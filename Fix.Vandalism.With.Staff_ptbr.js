// Variáveis Globais
var staffFixesVandalismSubscription = null; // Mantém a inscrição se o plugin estiver ativo
var tickCounter = 0; // Usado para verificar vandalismo apenas a cada n ticks

// --- Funções Principais ---
var main = function() {
    if (network.mode !== "client") {
        ui.registerMenuItem("Consertar vandalismo com funcionários", function () {
            showWindow();
        });

        subscribeToStaffFixesVandalism(config.getPluginEnabled());
    }
};

function showWindow() {
    // Constrói a janela de gerenciamento do plugin

    const window = ui.getWindow('staff_fix_vandalism_management');
    if (window) {
        window.bringToFront();
        return;
    }
  
    const windowDesc = {
      classification: 'staff_fix_vandalism_management',
      width: 210,
      height: 140,
      title: 'Gerenciador de Reparos',
      widgets: [
        makeCheckboxWidget (
            20,
            210,
            "Faz com que os funcionários selecionados consertem objetos vandalizados ao passarem por eles por um custo fixo",
            "Consertar usando funcionários",
            config.getPluginEnabled(),
            function(isChecked){subscribeToStaffFixesVandalism(isChecked);}
        ),

        makeCheckboxWidget(
            45,
            100,
            "Faz com que os zeladores consertem o vandalismo (o mais lógico por definição)", 
            "Zeladores", 
            config.getHandymenFixVandalism(), 
            function(isChecked){config.setHandymenFixVandalism(isChecked);}
        ),

        makeCheckboxWidget(
            60,
            100,
            "Faz com que os mecânicos consertem o vandalismo (afinal, eles são os técnicos)",
            "Mecânicos", 
            config.getMechanicsFixVandalism(), 
            function(isChecked){config.setMechanicsFixVandalism(isChecked);}
        ),

        makeCheckboxWidget(
            75,
            100,
            "Faz com que os guardas consertem o vandalismo (já que não impediram, que ajudem a limpar)", 
            "Guardas de Segurança", 
            config.getGuardsFixVandalism(), 
            function(isChecked){config.setGuardsFixVandalism(isChecked);}
        ),

        makeCheckboxWidget(
            90,
            100,
            "Faz com que os animadores consertem o vandalismo (porque... por que não?)", 
            "Animadores", 
            config.getEntertainersFixVandalism(), 
            function(isChecked){config.setEntertainersFixVandalism(isChecked);}
        ),
        
        {
            type: 'label',
            x: 5,
            y: 115,
            width: 210,
            height: 10,
            tooltip: 'Altera o custo do reparo. 100% é o mesmo valor de trocar o item manualmente.',
            text: "Custo de Reparo:",
            onChange: function() {},
        },

        {
            type: 'dropdown',
            x: 95, // Ajustado para não sobrepor o texto
            y: 115,
            width: 80,
            height: 13,
            items: repairCostOptions.map(function(v){return v.s}),
            selectedIndex: repairCostOptions.map(function(v){return v.n}).indexOf(config.getRepairCostFactor()),
            onChange: function(index) {config.setRepairCostFactor(repairCostOptions[index].n);}
        },
      ],
    };
    ui.openWindow(windowDesc);
}

function makeCheckboxWidget(y, width, tooltip, text, isChecked, onChange) {
    return {
      type: 'checkbox',
      x: 5,
      y,
      width,
      height: 10,
      tooltip,
      text,
      isChecked,
      onChange,
    };
}

function subscribeToStaffFixesVandalism(bool) {
    config.setPluginEnabled(bool);

    if (bool) {
        staffFixesVandalismSubscription = context.subscribe(
            'interval.tick',
            function() {
                fixVandalismWithSelectedStaff()
            }
        );   
    } else {
        if (staffFixesVandalismSubscription) {
            staffFixesVandalismSubscription.dispose();
        }
    }
}

function fixVandalismWithSelectedStaff() {
    tickCounter = (tickCounter+1) % 20; 
    if (tickCounter === 0) {
        var allStaff = map.getAllEntities('staff');

        for (var staffNum = 0; staffNum < allStaff.length; staffNum++) {
            var sm = allStaff[staffNum];
            
            if (staffTypeIncluded(sm.staffType)) {
                var smTile = map.getTile(sm.x/32, sm.y/32);
                
                for (var elemNum = 0; elemNum < smTile.numElements; elemNum++) {
                    var element = smTile.getElement(elemNum);

                    if (element.type === 'footpath' && element.baseZ === sm.z) {

                        if (element.isAdditionBroken && element.edges !== 15) {

                            if (park.getFlag("noMoney")) {
                                element.isAdditionBroken = false;
                            }

                            else {
                                context.executeAction(
                                    "footpathadditionplace",
                                    {
                                        x: smTile.x * 32,
                                        y: smTile.y * 32,
                                        z: sm.z,
                                        object: context.getObject("footpath_addition", element.addition).index,
                                    },
                                    function(_a) {
                                        if (_a.cost) {
                                            park.cash -= _a.cost * config.getRepairCostFactor() - _a.cost;
                                        }
                                    }
                                );
                            }
                        }
                        break;
                    }
                }
            }
        }
    }
}

function staffTypeIncluded(staffType) {
    var included = false;
    switch (staffType) {
        case "handyman":
            included = config.getHandymenFixVandalism();
            break;
        
        case "mechanic":
            included = config.getMechanicsFixVandalism();
            break;

        case "security":
            included = config.getGuardsFixVandalism();
            break;

        case "entertainer":
            included = config.getEntertainersFixVandalism();
            break;

        default:
            included = false;
            break;
    }
    return included;
}

const pluginEnabled = 'FixVandalismWithStaff.pluginEnabled';
const handymenFixVandalism = 'FixVandalismWithStaff.handymenFixVandalism';
const mechanicsFixVandalism = 'FixVandalismWithStaff.mechanicsFixVandalism';
const guardsFixVandalism = 'FixVandalismWithStaff.guardsFixVandalism';
const entertainersFixVandalism = 'FixVandalismWithStaff.entertainersFixVandalism';
const repairCostFactor = 'FixVandalismWithStaff.repairCostFactor';

const defaults = {
    pluginEnabled: true,
    handymenFixVandalism: true,
    mechanicsFixVandalism: false,
    guardsFixVandalism: false,
    entertainersFixVandalism: false,
    repairCostFactor: 1.00,
};

const config = {
    getPluginEnabled() { return context.sharedStorage.get(pluginEnabled, defaults.pluginEnabled); },
    setPluginEnabled(bool) { return context.sharedStorage.set(pluginEnabled, bool); },
    getHandymenFixVandalism() { return context.sharedStorage.get(handymenFixVandalism, defaults.handymenFixVandalism); },
    setHandymenFixVandalism(bool) { return context.sharedStorage.set(handymenFixVandalism, bool); },
    getMechanicsFixVandalism() { return context.sharedStorage.get(mechanicsFixVandalism, defaults.mechanicsFixVandalism); },
    setMechanicsFixVandalism(bool) { return context.sharedStorage.set(mechanicsFixVandalism, bool); },
    getGuardsFixVandalism() { return context.sharedStorage.get(guardsFixVandalism, defaults.guardsFixVandalism); },
    setGuardsFixVandalism(bool) { return context.sharedStorage.set(guardsFixVandalism, bool); },
    getEntertainersFixVandalism() { return context.sharedStorage.get(entertainersFixVandalism, defaults.entertainersFixVandalism); },
    setEntertainersFixVandalism(bool) { return context.sharedStorage.set(entertainersFixVandalism, bool); },
    getRepairCostFactor() { return context.sharedStorage.get(repairCostFactor, defaults.repairCostFactor); },
    setRepairCostFactor(num) { return context.sharedStorage.set(repairCostFactor, num); }
};

const repairCostOptions = [
    {s: 'Grátis', n: 0.00},
    {s: '10%', n: 0.10},
    {s: '25%', n: 0.25},
    {s: '50%', n: 0.50},
    {s: '100%', n: 1.00},
    {s: '150%', n: 1.50},
    {s: '250%', n: 2.50},
    {s: '500%', n: 5.00},
    {s: '1000%', n: 10.00},
    {s: '10000%', n: 100.00},
];

registerPlugin({
    name: 'Consertar vandalismo com funcionários',
    version: '1.1',
    authors: ['Wessel Ammerlaan', 'PhasecoreX'],
    type: 'remote',
    licence: 'MIT',
    main: main
});