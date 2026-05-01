!(function() {
    'use strict';

    // Configurações de armazenamento
    var baseKey = 'RidePriceManager.',
        t_goodValue = baseKey + 'goodValueEnabled',
        t_ignoreFree = baseKey + 'ignoreFreeRidesEnabled',
        t_lazyTax = baseKey + 'lazyTaxFactor',
        t_pluginEnabled = baseKey + 'pluginEnabled',
        t_unbound = baseKey + 'unboundPriceEnabled';

    // Valores padrão
    var c = false, a = true, u = 0, d = true, s = false;

    // Opções de "Imposto de Preguiça" (Lazy Tax)
    var taxOptions = [
        { s: '0%', n: 0 }, { s: '5%', n: .05 }, { s: '10%', n: .1 }, 
        { s: '15%', n: .15 }, { s: '20%', n: .2 }, { s: '30%', n: .3 }, 
        { s: '40%', n: .4 }, { s: '50%', n: .5 }
    ];

    // Funções de Get/Set
    var getGoodValue = function() { return context.sharedStorage.get(t_goodValue, c) },
        setGoodValue = function(e) { return context.sharedStorage.set(t_goodValue, e) },
        getIgnoreFree = function() { return context.sharedStorage.get(t_ignoreFree, a) },
        setIgnoreFree = function(e) { return context.sharedStorage.set(t_ignoreFree, e) },
        getLazyTax = function() { return context.sharedStorage.get(t_lazyTax, u) },
        setLazyTax = function(e) { return context.sharedStorage.set(t_lazyTax, e) },
        getEnabled = function() { return context.sharedStorage.get(t_pluginEnabled, d) },
        setEnabled = function(e) { return context.sharedStorage.set(t_pluginEnabled, e) },
        getUnbound = function() { return context.sharedStorage.get(t_unbound, s) },
        setUnbound = function(e) { return context.sharedStorage.set(t_unbound, e) };

    // Lógica do Plugin
    var Manager = (function() {
        function Manager() {}
        Manager.updateRidePrices = function() {
            if (getEnabled()) {
                map.rides.map(function(ride) {
                    // Se ignorar gratuitos estiver ativo e o preço for 0, pula.
                    if (0 === ride.price[0] && getIgnoreFree()) return;
                    Manager.setRidePrice(ride);
                });
            }
        };
        Manager.forceUpdateRidePrices = function() {
            map.rides.map(function(ride) { return Manager.setRidePrice(ride); });
        };
        Manager.makeRidesFree = function() {
            map.rides.map(function(ride) { return Manager.setRidePrice(ride, 0); });
        };
        Manager.setRidePrice = function(ride, price) {
            if (Manager.isOpenAndRatedRide(ride)) {
                if (price === undefined) price = Manager.calculateRidePrice(ride);
                context.executeAction('ridesetprice', { ride: ride.id, price: price, isPrimaryPrice: true }, function() {});
            }
        };
        Manager.isOpenAndRatedRide = function(ride) {
            return 'ride' === ride.classification && 'open' === ride.status && -1 !== ride.excitement;
        };
        Manager.calculateRidePrice = function(ride) {
            var val = (park.entranceFee > 0 && !park.getFlag('freeParkEntry')) ? Math.floor(ride.value / 4) : ride.value;
            // Se "Bom Valor" estiver ativo, cobra metade, senão cobra o valor cheio ajustado
            var finalPrice = getGoodValue() ? Math.floor(val / 2) : 2 * val;
            
            if (getLazyTax() > 0) {
                finalPrice *= (1 - getLazyTax());
                finalPrice = Math.floor(finalPrice);
            }
            // Se não permitir preços infinitos, trava em $20.00
            if (!getUnbound()) finalPrice = Math.min(finalPrice, 200);
            
            return finalPrice;
        };
        return Manager;
    })();

    var windowId = 'ride_price_manager_window';

    function makeCheckbox(y, tooltip, text, isChecked, onChange) {
        return { type: 'checkbox', x: 5, y: y, width: 220, height: 10, tooltip: tooltip, text: text, isChecked: isChecked, onChange: onChange };
    }

    registerPlugin({
        name: 'Gerenciador de Preços (Ride Price)',
        version: '1.3.2',
        authors: ['mgovea', 'Sadret', 'kscheel'],
        type: 'remote',
        licence: 'MIT',
        main: function() {
            if (typeof ui !== 'undefined') {
                ui.registerMenuItem('Gerenciador de Preços', function() {
                    var window = ui.getWindow(windowId);
                    if (window) {
                        window.bringToFront();
                    } else {
                        ui.openWindow({
                            classification: windowId,
                            width: 250,
                            height: 165,
                            title: 'Gerenciador de Preços',
                            widgets: [
                                makeCheckbox(20, 'Desmarcar desativa completamente o plugin', 'Ativar gerenciamento automático', getEnabled(), setEnabled),
                                makeCheckbox(45, 'Evita que o plugin mude preços de brinquedos gratuitos (bom para transporte)', 'Ignorar brinquedos gratuitos', getIgnoreFree(), setIgnoreFree),
                                makeCheckbox(60, 'Cobra menos para os visitantes acharem que é um ótimo negócio', 'Preços de "Bom Valor"', getGoodValue(), setGoodValue),
                                { type: 'label', x: 5, y: 75, width: 100, height: 10, text: 'Imposto de Preguiça:', tooltip: 'Reduz o preço para compensar a ajuda que o plugin te dá' },
                                {
                                    type: 'dropdown', x: 110, y: 75, width: 50, height: 13,
                                    items: taxOptions.map(function(o) { return o.s }),
                                    selectedIndex: taxOptions.map(function(o) { return o.n }).indexOf(getLazyTax()),
                                    onChange: function(i) { setLazyTax(taxOptions[i].n) }
                                },
                                makeCheckbox(92, 'Por padrão o limite é $20.00. Ative para permitir preços maiores.', 'Permitir preços acima de $20', getUnbound(), setUnbound),
                                {
                                    type: 'button', x: 5, y: 110, width: 240, height: 21,
                                    text: 'Recalcular TODOS os preços agora',
                                    onClick: function() { Manager.forceUpdateRidePrices() }
                                },
                                {
                                    type: 'button', x: 5, y: 135, width: 240, height: 21,
                                    text: 'Tornar TODOS os brinquedos GRATUITOS',
                                    onClick: function() { Manager.makeRidesFree() }
                                }
                            ]
                        });
                    }
                });
            }

            if (network.mode !== 'client') {
                context.subscribe('interval.day', function() { Manager.updateRidePrices(); });
                Manager.updateRidePrices();
            }
        }
    });
})();