// Copyright (c) 2021-2025 Sadret - Traduzido para PT-BR
!function(){
    "use strict";
    
    var storageKey = "price_manager",
        actionKey = "price-manager-action";

    // Classe para gerenciar as opções e persistência
    var Option = (function() {
        function e(e, t, i, n, r) {
            this.observers = [], this.persistence = e, this.name = t, 
            this.value = this.persistence.get(this.name, i), 
            this.text = n, this.tooltip = r;
        }
        e.prototype.getValue = function() { return this.value };
        e.prototype.setValue = function(e) {
            if (this.value !== e) {
                this.value = e;
                this.persistence.set(this.name, e);
                this.observers.forEach(function(t) { return t(e) });
            }
        };
        e.prototype.observeValue = function(e) { this.observers.push(e) };
        return e;
    })();

    // Configurações Globais Traduzidas
    var Config = (function() {
        function t(e) {
            this.automaticPriceManagementEnabled = new Option(e, "automaticPriceManagementEnabled", true, "Ativar atualizações diárias automáticas", "Atualiza os preços automaticamente a cada dia do jogo.");
            this.ridePriceManagementEnabled = new Option(e, "ridePriceManagementEnabled", true, "Ativar gerenciamento de brinquedos", "Em cenários com cobrança por brinquedo, o plugin gerencia os preços e habilita as opções abaixo.");
            this.freeTransportRidesEnabled = new Option(e, "freeTransportRidesEnabled", false, "Tornar transportes gratuitos", "Não cobra nada por trens, monotrilhos, teleféricos, etc.");
            this.keepFreeRidesFreeEnabled = new Option(e, "keepFreeRidesFreeEnabled", false, "Manter brinquedos grátis", "Não altera o preço de brinquedos que já estão com valor zero.");
            this.goodValueEnabled = new Option(e, "goodValueEnabled", false, "Ativar preços de 'Bom Valor'", "Cobra apenas 1/4 do valor, fazendo os visitantes acharem que é um ótimo negócio.");
            this.lazyTaxEnabled = new Option(e, "lazyTaxEnabled", false, "Ativar 'Imposto de Preguiça'", "Reduz o preço em uma porcentagem para equilibrar a vantagem do plugin.");
            this.lazyTaxFactor = new Option(e, "lazyTaxFactor", 50, "", "Porcentagem de redução para o imposto de preguiça.");
            this.priceLimit = new Option(e, "priceLimit", 200, "Limitar preços em", "Define o valor máximo. O padrão é " + context.formatString("{CURRENCY2DP}", 200) + ".");
            
            this.shopPriceManagementEnabled = new Option(e, "shopPriceManagementEnabled", true, "Ativar gerenciamento de lojas", "Gerencia preços de lojas e fotos de brinquedos.");
            this.overchargeUmbrellasPolicy = new Option(e, "overchargeUmbrellasPolicy", "never", "Cobrar caro por guarda-chuvas", "Define o preço para 20.00€/$, que os visitantes sempre pagam quando chove.");
            
            this.toiletPriceManagementEnabled = new Option(e, "toiletPriceManagementEnabled", true, "Ativar gerenciamento de banheiros", "Define um preço fixo para todos os banheiros.");
            this.toiletPrice = new Option(e, "toiletPrice", 4, "", "Valor cobrado pelo uso do banheiro.");
            
            this.parkPriceManagementEnabled = new Option(e, "parkPriceManagementEnabled", true, "Ativar gerenciamento da entrada", "Gerencia o valor da entrada do parque baseado no dinheiro dos visitantes.");
            this.parkPricePolicy = new Option(e, "parkPricePolicy", "minimum", "Basear em... dinheiro inicial", "O preço da entrada será limitado pelo dinheiro (Mínimo, Médio ou Máximo) que os visitantes trazem.");
            
            this.rct1ChargePolicy = new Option(e, "rct1ChargePolicy", "rides", "RCT1: Cobrar por", "Em cenários estilo RCT1, cobrar por brinquedos, entrada ou ambos.");
            this.serverWriteAdminOnly = new Option(e, "serverWriteAdminOnly", true, "Multiplayer: Apenas Admin altera", "Apenas jogadores com direitos de admin podem mudar a configuração no servidor.");
        }
        t.prototype.saveAsDefault = function() {
            var t = this;
            Object.keys(this).map(function(e) { return t[e] }).filter(function(e) { return e instanceof Option }).forEach(function(t) {
                context.sharedStorage.set(storageKey + "." + t.name, t.getValue());
            });
        };
        return t;
    })();

    // Lógica de Preços de Itens (Comida, Bebida, etc.)
    var ItemManager = (function() {
        function e() {}
        e.getItemPrice = function(itemType, config) {
            // Lógica de guarda-chuva (tipo 4)
            if (4 === itemType) {
                switch (config.overchargeUmbrellasPolicy.getValue()) {
                    case "when it rains": if (this.isRaining()) return 200; break;
                    case "always": return 200;
                }
            }
            // Ajuste de temperatura (Quente > 21°C / Frio < 11°C)
            return climate.current.temperature >= 21 ? this.items[itemType][1] : 
                   climate.current.temperature <= 11 ? this.items[itemType][2] : this.items[itemType][0];
        };
        e.isRaining = function() {
            return ["rain", "heavyRain", "thunder"].indexOf(climate.current.weather) !== -1;
        };
        // Tabela de preços padrão [Normal, Calor, Frio]
        e.items = [[14,14,14],[30,30,30],[7,7,8],[30,30,30],[35,25,50],[12,20,10],[19,19,22],[16,16,18],[10,15,6],[9,9,6],[0,0,0],[0,0,0],[0,0,0],[21,21,25],[0,0,0],[13,13,11],[17,17,20],[22,20,18],[27,32,24],[10,10,10],[37,37,37],[8,7,10],[11,15,20],[0,0,0],[19,19,22],[11,21,10],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[30,30,30],[30,30,30],[30,30,30],[11,11,11],[13,13,20],[10,20,10],[13,11,14],[15,20,12],[17,17,20],[17,17,20],[13,13,15],[14,14,16],[11,19,11],[10,14,10],[11,14,11],[19,19,17],[8,8,8],[0,0,0],[0,0,0],[0,0,0],[16,16,20],[0,0,0]];
        return e;
    })();

    // Lógica Central do Price Manager
    var PriceManager = (function() {
        function e(e) {
            var t = this; this.config = e;
            context.subscribe("interval.day", function() {
                if(e.automaticPriceManagementEnabled.getValue()) t.updatePrices();
            });
            if(e.automaticPriceManagementEnabled.getValue()) this.updatePrices();
        }
        e.prototype.updatePrices = function(forceFree) {
            var t = this; if (void 0 === forceFree) forceFree = !1;
            if (!park.getFlag("noMoney")) {
                this.updateParkPrice();
                map.rides.forEach(function(r) { return t.updatePrice(r, forceFree) });
            }
        };
        e.prototype.updateParkPrice = function() {
            if (this.config.parkPriceManagementEnabled.getValue()) {
                var isFree = park.getFlag("freeParkEntry") && !park.getFlag("unlockAllPrices");
                var maxFee = 0;
                if (!isFree) {
                    var policy = this.config.parkPricePolicy.getValue();
                    maxFee = (policy === "minimum") ? park.guestInitialCash - 100 : 
                             (policy === "average") ? park.guestInitialCash + 50 : park.guestInitialCash + 200;
                    this.setParkPrice(Math.min(park.totalRideValueForMoney, maxFee));
                } else {
                    this.setParkPrice(0);
                }
            }
        };
        e.prototype.setParkPrice = function(v) { context.executeAction("parksetentrancefee", { value: v }, function() {}) };
        e.prototype.setRidePrice = function(r, p, isPri) { context.executeAction("ridesetprice", { ride: r.id, price: p, isPrimaryPrice: isPri }, function() {}) };
        
        e.prototype.updatePrice = function(ride, forceFree) {
            if (ride.price.length !== 0) {
                if (ride.classification === "ride") {
                    if (this.config.ridePriceManagementEnabled.getValue() && ride.excitement >= 0) {
                        var p = forceFree ? 0 : this.calculateRidePrice(ride);
                        this.setRidePrice(ride, p, true);
                    }
                } else {
                    // Lojas e Banheiros
                    if (ride.type === 36) { // Banheiro
                        if (this.config.toiletPriceManagementEnabled.getValue()) this.setRidePrice(ride, this.config.toiletPrice.getValue(), true);
                    } else {
                        if (this.config.shopPriceManagementEnabled.getValue()) {
                            var price1 = ItemManager.getItemPrice(ride.object.shopItem, this.config);
                            this.setRidePrice(ride, price1, true);
                            if (ride.price.length > 1) {
                                var price2 = ItemManager.getItemPrice(ride.object.shopItemSecondary, this.config);
                                this.setRidePrice(ride, price2, false);
                            }
                        }
                    }
                }
            }
        };
        e.prototype.calculateRidePrice = function(e) {
            // Se for grátis por causa da entrada do parque
            if (!park.getFlag("freeParkEntry") && !park.getFlag("unlockAllPrices")) return 0;
            // Checa transportes
            if (this.config.freeTransportRidesEnabled.getValue() && [5,6,18,43,63].indexOf(e.type) !== -1) return 0;
            if (this.config.keepFreeRidesFreeEnabled.getValue() && 0 === e.price[0]) return 0;
            
            var base = e.value >> (park.getFlag("freeParkEntry") ? 0 : 2);
            var finalP = this.config.goodValueEnabled.getValue() ? base >> 1 : base << 1;
            
            if (this.config.lazyTaxEnabled.getValue()) {
                finalP = Math.floor(finalP * (1 - this.config.lazyTaxFactor.getValue() / 100));
            }
            return Math.min(finalP, this.config.priceLimit.getValue());
        };
        return e;
    })();

    // Interface Gráfica Traduzida
    var UI = (function() {
        function e(t, i) {
            var n = this; this.config = t;
            var width = 320, stepY = 16, currentY = 19;
            function nextY(s) { var r = currentY; currentY += s; return r; }
            
            function makeLabel(opt, indent) {
                return { type: "label", x: 5 + (indent ? 13 : 0), y: nextY(16) + 1, width: 280, height: 12, text: opt.text, tooltip: opt.tooltip };
            }
            function makeCheckbox(opt, indent) {
                return { type: "checkbox", x: 5 + (indent ? 13 : 0), y: nextY(16) + 1, width: 280, height: 12, text: opt.text, tooltip: opt.tooltip, isChecked: opt.getValue(), 
                    onChange: function(v) { opt.setValue(v) } 
                };
            }
            function makeSpinner(opt, formatFn, min, max, step) {
                return { type: "spinner", x: 219, y: currentY - 16, width: 96, height: 14, tooltip: opt.tooltip, text: formatFn(opt.getValue()),
                    onDecrement: function() { opt.setValue(Math.max(min, opt.getValue() - step)) },
                    onIncrement: function() { opt.setValue(Math.min(max, opt.getValue() + step)) }
                };
            }
            function makeDropdown(opt, items) {
                return { type: "dropdown", x: 219, y: currentY - 16, width: 96, height: 14, tooltip: opt.tooltip, items: items, selectedIndex: items.indexOf(opt.getValue()),
                    onChange: function(i) { opt.setValue(items[i]) }
                };
            }
            function makeButton(text, tip, onClick) {
                return { type: "button", x: 5, y: nextY(32), width: 310, height: 30, text: text, tooltip: tip, onClick: onClick };
            }

            var widgets = [];
            widgets.push(makeCheckbox(t.automaticPriceManagementEnabled));
            nextY(stepY);
            widgets.push(makeCheckbox(t.ridePriceManagementEnabled));
            widgets.push(makeCheckbox(t.freeTransportRidesEnabled, true));
            widgets.push(makeCheckbox(t.keepFreeRidesFreeEnabled, true));
            widgets.push(makeCheckbox(t.goodValueEnabled, true));
            widgets.push(makeCheckbox(t.lazyTaxEnabled, true));
            makeSpinner(t.lazyTaxFactor, function(v){return v+"%"}, 0, 100, 5);
            widgets.push(makeLabel(t.priceLimit, true));
            makeSpinner(t.priceLimit, function(v){return context.formatString("{CURRENCY2DP}", v)}, 0, 200, 10);
            
            nextY(stepY);
            widgets.push(makeCheckbox(t.shopPriceManagementEnabled));
            widgets.push(makeLabel(t.overchargeUmbrellasPolicy, true));
            widgets.push(makeDropdown(t.overchargeUmbrellasPolicy, ["always", "when it rains", "never"]));
            
            nextY(stepY);
            widgets.push(makeCheckbox(t.toiletPriceManagementEnabled));
            makeSpinner(t.toiletPrice, function(v){return context.formatString("{CURRENCY2DP}", v)}, 0, 200, 1);
            
            nextY(stepY);
            widgets.push(makeCheckbox(t.parkPriceManagementEnabled));
            widgets.push(makeLabel(t.parkPricePolicy, true));
            widgets.push(makeDropdown(t.parkPricePolicy, ["minimum", "average", "maximum"]));
            
            nextY(stepY);
            widgets.push(makeLabel(t.rct1ChargePolicy));
            widgets.push(makeDropdown(t.rct1ChargePolicy, ["rides", "park entry", "both"]));
            
            nextY(stepY);
            widgets.push(makeCheckbox(t.serverWriteAdminOnly));
            nextY(stepY);
            
            widgets.push(makeButton("Atualizar todos os preços AGORA", "O plugin atualiza os preços imediatamente seguindo as regras acima.", function(){ i.updatePrices() }));
            widgets.push(makeButton("Tornar tudo GRATUITO", "Zera os preços de tudo. Desative o gerenciamento automático antes, ou eles voltarão ao normal amanhã.", function(){ i.updatePrices(true) }));
            widgets.push(makeButton("Salvar como padrão", "Salva as configs atuais como o padrão para novos parques.", function(){ t.saveAsDefault() }));
            
            widgets.push({ type: "label", x: 5, y: nextY(16)+1, width: 310, height: 12, isDisabled: true, text: "Traduzido por Gemini - Original por Sadret", textAlign: "centred" });

            this.windowDesc = { classification: "price-manager", width: width, height: currentY + 5, title: "Gerenciador de Preços Pro (v1.1.7)", widgets: widgets };
        }
        e.prototype.show = function() {
            var t = ui.getWindow("price-manager");
            t ? t.bringToFront() : ui.openWindow(this.windowDesc);
        };
        return e;
    })();

    registerPlugin({
        name: "Gerenciador de Preços Pro",
        version: "1.1.7",
        authors: ["Sadret"],
        type: "remote",
        licence: "GPL-3.0",
        main: function() {
            var storage = {
                get: function(k, d) { return context.getParkStorage(storageKey).get(k) || context.sharedStorage.get(storageKey + "." + k, d) },
                set: function(k, v) { return context.getParkStorage(storageKey).set(k, v) }
            };
            var config = new Config(storage);
            var manager = new PriceManager(config);
            
            if (typeof ui !== 'undefined') {
                var gui = new UI(config, manager);
                ui.registerMenuItem("Gerenciador de Preços Pro", function() { gui.show() });
            }
        }
    });
}();