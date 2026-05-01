"use strict";

var _get = function get(object, property, receiver) { if (object === null) object = Function.prototype; var desc = Object.getOwnPropertyDescriptor(object, property); if (desc === undefined) { var parent = Object.getPrototypeOf(object); if (parent === null) { return undefined; } else { return get(parent, property, receiver); } } else if ("value" in desc) { return desc.value; } else { var getter = desc.get; if (getter === undefined) { return undefined; } return getter.call(receiver); } };
var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();
function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }
function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }
function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

var Element = function () {
    function Element() {
        _classCallCheck(this, Element);
        this._parent = null;
        this._marginTop = 0;
        this._marginBottom = 2;
        this._marginLeft = 0;
        this._marginRight = 0;
        this._x = 0;
        this._y = 0;
        this._width = 100;
        this._height = 0;
        this._hasRelativeWidth = true;
        this._hasRelativeHeight = false;
        this._isRemainingFiller = false;
        this._requireSync = false;
        this._isDisabled = false;
    }
    _createClass(Element, [{
        key: "isDisabled",
        value: function isDisabled() {
            if (!this._isDisabled && this._parent != null) {
                return this._parent.isDisabled();
            }
            return this._isDisabled;
        }
    }, {
        key: "setIsDisabled",
        value: function setIsDisabled(isDisabled) {
            this._isDisabled = isDisabled;
            this.requestSync();
        }
    }, {
        key: "getPixelWidth",
        value: function getPixelWidth() {
            if (this._parent == null) {
                return this._width;
            } else if (this._isRemainingFiller && this._parent._isHorizontal) {
                return this._parent.getRemainingWidth();
            } else if (this._hasRelativeWidth) {
                if (!this._parent._isHorizontal) {
                    return this._parent.getContentWidth() / 100 * this._width;
                } else {
                    return (this._parent.getContentWidth() - this._parent.getTotalChildMarginWidths()) / 100 * this._width;
                }
            } else {
                return this._width;
            }
        }
    }, {
        key: "setWidth",
        value: function setWidth(width) {
            this._width = width;
            this._hasRelativeWidth = false;
            this.onDimensionsChanged();
        }
    }, {
        key: "getPixelHeight",
        value: function getPixelHeight() {
            if (this._parent == null) {
                return this._height;
            } else if (this._isRemainingFiller && !this._parent._isHorizontal) {
                return this._parent.getRemainingHeight();
            } else if (this._hasRelativeHeight) {
                if (!this._parent._isHorizontal) {
                    return (this._parent.getContentHeight() - this._parent.getTotalChildMarginHeights()) / 100 * this._height;
                } else {
                    return this._parent.getContentHeight() / 100 * this._height;
                }
            } else {
                return this._height;
            }
        }
    }, {
        key: "setHeight",
        value: function setHeight(height) {
            this._height = height;
            this._hasRelativeHeight = false;
            this.onDimensionsChanged();
        }
    }, {
        key: "getRelativeWidth",
        value: function getRelativeWidth() {
            if (this._hasRelativeWidth) {
                return this._width;
            } else {
                if (this._parent != null) {
                    return this._width / this._parent.getContentWidth() * 100;
                }
                throw new Error("A largura relativa não pôde ser calculada.");
            }
        }
    }, {
        key: "setRelativeWidth",
        value: function setRelativeWidth(percentage) {
            this._width = percentage;
            this._hasRelativeWidth = true;
            this.onDimensionsChanged();
        }
    }, {
        key: "getRelativeHeight",
        value: function getRelativeHeight() {
            if (this._hasRelativeHeight) {
                return this._height;
            } else {
                if (this._parent != null) {
                    return this._height / this._parent.getContentHeight() * 100;
                }
                throw new Error("A altura relativa não pôde ser calculada.");
            }
        }
    }, {
        key: "setRelativeHeight",
        value: function setRelativeHeight(percentage) {
            this._height = percentage;
            this._hasRelativeHeight = true;
            this.onDimensionsChanged();
        }
    }, {
        key: "getMargins",
        value: function getMargins() {
            return { top: this._marginTop, bottom: this._marginBottom, left: this._marginLeft, right: this._marginRight };
        }
    }, {
        key: "setMargins",
        value: function setMargins(top, bottom, left, right) {
            this._marginTop = top;
            this._marginBottom = bottom;
            this._marginLeft = left;
            this._marginRight = right;
        }
    }, {
        key: "getWindow",
        value: function getWindow() {
            if (this._parent == null) return null;
            return this._parent.getWindow();
        }
    }, {
        key: "requestSync",
        value: function requestSync() {
            var window = this.getWindow();
            if (window != null && window.isOpen()) {
                this._requireSync = true;
            }
        }
    }, {
        key: "requiresSync",
        value: function requiresSync() {
            if (this._parent != null) {
                return this._requireSync || this._parent.requiresSync();
            }
            return this._requireSync;
        }
    }, {
        key: "requestRefresh",
        value: function requestRefresh() {
            var window = this.getWindow();
            if (window != null) {
                window.requestRefresh();
            }
        }
    }, {
        key: "onDimensionsChanged",
        value: function onDimensionsChanged() {
            if (this._parent != null) {
                this._parent._updateChildDimensions();
            }
            this.requestSync();
        }
    }, {
        key: "_getDescription",
        value: function _getDescription() {
            return null;
        }
    }, {
        key: "_update",
        value: function _update() {
            this._requireSync = false;
        }
    }, {
        key: "_getWindowPixelPosition",
        value: function _getWindowPixelPosition() {
            if (this._parent) {
                var pos = this._parent._getWindowPixelPosition();
                pos.x += this._x;
                pos.y += this._y;
                return pos;
            } else {
                return { x: this._x, y: this._y };
            }
        }
    }]);
    return Element;
}();

var Box = function (_Element) {
    _inherits(Box, _Element);
    function Box() {
        _classCallCheck(this, Box);
        var _this = _possibleConstructorReturn(this, (Box.__proto__ || Object.getPrototypeOf(Box)).call(this));
        _this._width = 100;
        _this.setPadding(3, 3, 4, 4);
        _this._isHorizontal = false;
        _this._children = [];
        return _this;
    }
    _createClass(Box, [{
        key: "addChild",
        value: function addChild(child) {
            this._children.push(child);
            child._parent = this;
            this._updateChildDimensions();
        }
    }, {
        key: "getChildren",
        value: function getChildren() {
            return this._children;
        }
    }, {
        key: "removeChild",
        value: function removeChild(child) {
            var index = this._children.indexOf(child);
            if (index < 0) {
                throw new Error("O elemento não é filho desta caixa.");
            }
            this._children[index]._parent = null;
            this._children.splice(index, 1);
            this.requestSync();
        }
    }, {
        key: "getContentWidth",
        value: function getContentWidth() {
            return this.getPixelWidth() - this._paddingLeft - this._paddingRight;
        }
    }, {
        key: "getContentHeight",
        value: function getContentHeight() {
            return this.getPixelHeight() - this._paddingTop - this._paddingBottom;
        }
    }, {
        key: "getPadding",
        value: function getPadding() {
            return { top: this._paddingTop, bottom: this._paddingBottom, left: this._paddingLeft, right: this._paddingRight };
        }
    }, {
        key: "setPadding",
        value: function setPadding(top, bottom, left, right) {
            this._paddingTop = top;
            this._paddingBottom = bottom;
            this._paddingLeft = left;
            this._paddingRight = right;
        }
    }, {
        key: "onDimensionsChanged",
        value: function onDimensionsChanged() {
            this._updateChildDimensions();
            for (var i = 0; i < this._children.length; i++) {
                var child = this._children[i];
                if (child._hasRelativeWidth || child._hasRelativeHeight) {
                    child.onDimensionsChanged();
                }
            }
            _get(Box.prototype.__proto__ || Object.getPrototypeOf(Box.prototype), "onDimensionsChanged", this).call(this);
        }
    }, {
        key: "getTotalChildMarginWidths",
        value: function getTotalChildMarginWidths() {
            var width = 0;
            for (var i = 0; i < this._children.length; i++) {
                var child = this._children[i];
                if (i < this._children.length - 1) {
                    width += Math.max(child._marginRight, this._children[i + 1]._marginLeft);
                }
            }
            return width;
        }
    }, {
        key: "getTotalChildMarginHeights",
        value: function getTotalChildMarginHeights() {
            var height = 0;
            for (var i = 0; i < this._children.length; i++) {
                var child = this._children[i];
                if (i < this._children.length - 1) {
                    height += Math.max(child._marginBottom, this._children[i + 1]._marginTop);
                }
            }
            return height;
        }
    }, {
        key: "_updateChildDimensions",
        value: function _updateChildDimensions() {}
    }, {
        key: "_getDescription",
        value: function _getDescription() {
            var fullDesc = [];
            for (var i = 0; i < this._children.length; i++) {
                var rDesc = this._children[i]._getDescription();
                if (rDesc != null) {
                    if (Array.isArray(rDesc)) {
                        fullDesc = fullDesc.concat(rDesc);
                    } else {
                        fullDesc.push(rDesc);
                    }
                }
            }
            return fullDesc;
        }
    }, {
        key: "_update",
        value: function _update() {
            for (var i = 0; i < this._children.length; i++) {
                this._children[i]._update();
            }
            this._requireSync = false;
        }
    }]);
    return Box;
}(Element);

var VerticalBox = function (_Box) {
    _inherits(VerticalBox, _Box);
    function VerticalBox() {
        _classCallCheck(this, VerticalBox);
        var _this2 = _possibleConstructorReturn(this, (VerticalBox.__proto__ || Object.getPrototypeOf(VerticalBox)).call(this));
        _this2._remainingHeightFiller = null;
        return _this2;
    }
    _createClass(VerticalBox, [{
        key: "addChild",
        value: function addChild(child) {
            _get(VerticalBox.prototype.__proto__ || Object.getPrototypeOf(VerticalBox.prototype), "addChild", this).call(this, child);
            if (child._hasRelativeHeight) {
                child.onDimensionsChanged();
            }
        }
    }, {
        key: "getRemainingHeight",
        value: function getRemainingHeight() {
            var height = 0;
            for (var i = 0; i < this._children.length; i++) {
                var child = this._children[i];
                if (!child._isRemainingFiller) height += child.getPixelHeight();
                if (i < this._children.length - 1) {
                    height += Math.max(child._marginBottom, this._children[i + 1]._marginTop);
                }
            }
            return this.getContentHeight() - height;
        }
    }, {
        key: "setRemainingHeightFiller",
        value: function setRemainingHeightFiller(child) {
            if (this._children.indexOf(child) < 0) {
                throw new Error("Filler deve ser filho deste elemento.");
            }
            if (this._remainingHeightFiller != null) {
                this._remainingHeightFiller._isRemainingFiller = false;
            }
            this._remainingHeightFiller = child;
            child._isRemainingFiller = true;
            this._updateChildDimensions();
            child.onDimensionsChanged();
        }
    }, {
        key: "_updateChildDimensions",
        value: function _updateChildDimensions() {
            var yPos = this._paddingTop;
            for (var i = 0; i < this._children.length; i++) {
                var child = this._children[i];
                child._x = this._paddingLeft; child._y = yPos;
                yPos += child.getPixelHeight();
                if (i < this._children.length - 1) {
                    yPos += Math.max(child._marginBottom, this._children[i + 1]._marginTop);
                }
            }
            if (!this._hasRelativeHeight && yPos + this._paddingBottom > this._height) {
                this.setHeight(yPos + this._paddingBottom);
            }
        }
    }]);
    return VerticalBox;
}(Box);

var Window = function (_VerticalBox) {
    _inherits(Window, _VerticalBox);
    function Window(classification) {
        var title = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : "";
        _classCallCheck(this, Window);
        var _this3 = _possibleConstructorReturn(this, (Window.__proto__ || Object.getPrototypeOf(Window)).call(this));
        _this3._hasRelativeWidth = false;
        _this3._width = 100;
        _this3._height = _this3._paddingTop + _this3._paddingBottom;
        _this3._handle = null;
        _this3._title = title;
        _this3._classification = classification;
        _this3._canResizeHorizontally = false;
        _this3._minWidth = 100;
        _this3._maxWidth = 100;
        _this3._canResizeVertically = false;
        _this3._minHeight = 100;
        _this3._maxHeight = 100;
        _this3._titleBarColor = 1;
        _this3._mainColor = 1;
        _this3._requestedRefresh = false;
        _this3._openAtPosition = false;
        _this3._onUpdate = null;
        _this3._onClose = null;
        return _this3;
    }
    _createClass(Window, [{
        key: "setTitle",
        value: function setTitle(title) {
            this._title = title;
            this.requestRefresh();
        }
    }, {
        key: "getTitle",
        value: function getTitle() { return this._title; }
    }, {
        key: "getMainColor",
        value: function getMainColor() { return this._mainColor; }
    }, {
        key: "getTitleBarColor",
        value: function getTitleBarColor() { return this._titleBarColor; }
    }, {
        key: "setColors",
        value: function setColors(mainColor) {
            var titleBarColor = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : -1;
            this._mainColor = mainColor;
            this._titleBarColor = (titleBarColor < 0) ? mainColor : titleBarColor;
            this.requestRefresh();
        }
    }, {
        key: "setOnUpdate",
        value: function setOnUpdate(onUpdate) { this._onUpdate = onUpdate; }
    }, {
        key: "setOnClose",
        value: function setOnClose(onClose) { this._onClose = onClose; }
    }, {
        key: "open",
        value: function open() {
            var desc = this._getDescription();
            this._handle = ui.openWindow(desc);
        }
    }, {
        key: "isOpen",
        value: function isOpen() { return this._handle != null; }
    }, {
        key: "requestRefresh",
        value: function requestRefresh() { if (this.isOpen()) this._requestedRefresh = true; }
    }, {
        key: "setHorizontalResize",
        value: function setHorizontalResize(canResizeHorizontally) {
            var minWidth = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 0;
            var maxWidth = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 0;
            this._canResizeHorizontally = canResizeHorizontally;
            this._minWidth = (canResizeHorizontally && minWidth == 0) ? this._width : minWidth;
            this._maxWidth = (canResizeHorizontally && maxWidth == 0) ? this._width : maxWidth;
            this.requestSync();
        }
    }, {
        key: "setVerticalResize",
        value: function setVerticalResize(canResizeVertically) {
            var minHeight = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 0;
            var maxHeight = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 0;
            this._canResizeVertically = canResizeVertically;
            this._minHeight = (canResizeVertically && minHeight == 0) ? this._height : minHeight;
            this._maxHeight = (canResizeVertically && maxHeight == 0) ? this._height : maxHeight;
            this.requestSync();
        }
    }, {
        key: "setWidth",
        value: function setWidth(pixels) {
            if (this.isOpen()) this._handle.width = pixels;
            _get(Window.prototype.__proto__ || Object.getPrototypeOf(Window.prototype), "setWidth", this).call(this, pixels);
            this.requestRefresh();
        }
    }, {
        key: "setHeight",
        value: function setHeight(pixels) {
            if (pixels < 16) pixels = 16;
            if (this.isOpen()) this._handle.height = pixels;
            _get(Window.prototype.__proto__ || Object.getPrototypeOf(Window.prototype), "setHeight", this).call(this, pixels);
            this.requestRefresh();
        }
    }, {
        key: "setPadding",
        value: function setPadding(top, bottom, left, right) {
            this._paddingTop = top + 15;
            this._paddingBottom = bottom + 1;
            this._paddingLeft = left;
            this._paddingRight = right;
            this.requestSync();
        }
    }, {
        key: "getWindow",
        value: function getWindow() { return this; }
    }, {
        key: "_getDescription",
        value: function _getDescription() {
            var _this4 = this;
            var widgets = _get(Window.prototype.__proto__ || Object.getPrototypeOf(Window.prototype), "_getDescription", this).call(this);
            return {
                classification: this._classification,
                width: this._width,
                height: this._height,
                minWidth: this._minWidth,
                maxWidth: this._maxWidth,
                minHeight: this._minHeight,
                maxHeight: this._maxHeight,
                title: this._title,
                colours: [this._titleBarColor, this._mainColor],
                widgets: widgets,
                onUpdate: function onUpdate() {
                    _this4._update();
                    if (_this4._onUpdate != null) _this4._onUpdate.call(_this4);
                },
                onClose: function onClose() {
                    _this4._handle = null;
                    if (_this4._onClose != null) _this4._onClose.call(_this4);
                }
            };
        }
    }, {
        key: "_update",
        value: function _update() {
            if (this._requestedRefresh && this.isOpen()) {
                var x = this._handle.x;
                var y = this._handle.y;
                this._handle.close();
                this.open();
                this._handle.x = x;
                this._handle.y = y;
                this._requestedRefresh = false;
            }
            _get(Window.prototype.__proto__ || Object.getPrototypeOf(Window.prototype), "_update", this).call(this);
        }
    }]);
    return Window;
}(VerticalBox);

var GroupBox = function (_Element2) {
    _inherits(GroupBox, _Element2);
    function GroupBox(text) {
        _classCallCheck(this, GroupBox);
        var _this5 = _possibleConstructorReturn(this, (GroupBox.__proto__ || Object.getPrototypeOf(GroupBox)).call(this));
        _this5._text = text;
        _this5._children = [];
        _this5._paddingTop = 12; _this5._paddingBottom = 5; _this5._paddingLeft = 5; _this5._paddingRight = 5;
        _this5._width = 100;
        return _this5;
    }
    _createClass(GroupBox, [{
        key: "addChild",
        value: function addChild(child) {
            this._children.push(child);
            child._parent = this;
            this._updateChildDimensions();
        }
    }, {
        key: "getContentWidth",
        value: function getContentWidth() { return this.getPixelWidth() - this._paddingLeft - this._paddingRight; }
    }, {
        key: "getContentHeight",
        value: function getContentHeight() { return this.getPixelHeight() - this._paddingTop - this._paddingBottom; }
    }, {
        key: "onDimensionsChanged",
        value: function onDimensionsChanged() {
            this._updateChildDimensions();
            for (var i = 0; i < this._children.length; i++) {
                if (this._children[i]._hasRelativeWidth || this._children[i]._hasRelativeHeight) this._children[i].onDimensionsChanged();
            }
            _get(GroupBox.prototype.__proto__ || Object.getPrototypeOf(GroupBox.prototype), "onDimensionsChanged", this).call(this);
        }
    }, {
        key: "_updateChildDimensions",
        value: function _updateChildDimensions() {
            var yPos = this._paddingTop;
            for (var i = 0; i < this._children.length; i++) {
                var child = this._children[i];
                child._x = this._paddingLeft; child._y = yPos;
                yPos += child.getPixelHeight();
                if (i < this._children.length - 1) yPos += Math.max(child._marginBottom, this._children[i + 1]._marginTop);
            }
            if (!this._hasRelativeHeight && yPos + this._paddingBottom > this._height) this.setHeight(yPos + this._paddingBottom);
        }
    }, {
        key: "_getDescription",
        value: function _getDescription() {
            var pos = this._getWindowPixelPosition();
            var desc = { type: "groupbox", x: pos.x, y: pos.y, width: this.getPixelWidth(), height: this.getPixelHeight(), text: this._text };
            var fullDesc = [desc];
            for (var i = 0; i < this._children.length; i++) {
                var rDesc = this._children[i]._getDescription();
                if (rDesc != null) fullDesc = fullDesc.concat(rDesc);
            }
            return fullDesc;
        }
    }]);
    return GroupBox;
}(Element);

var Label = function (_Element3) {
    _inherits(Label, _Element3);
    function Label(text) {
        _classCallCheck(this, Label);
        var _this6 = _possibleConstructorReturn(this, (Label.__proto__ || Object.getPrototypeOf(Label)).call(this));
        _this6._text = text; _this6._height = 11;
        return _this6;
    }
    _createClass(Label, [{
        key: "_getDescription",
        value: function _getDescription() {
            var pos = this._getWindowPixelPosition();
            return { type: "label", x: pos.x, y: pos.y, width: this.getPixelWidth(), height: this.getPixelHeight(), text: this._text };
        }
    }]);
    return Label;
}(Element);

var Checkbox = function (_Element4) {
    _inherits(Checkbox, _Element4);
    function Checkbox(text, onChange) {
        _classCallCheck(this, Checkbox);
        var _this7 = _possibleConstructorReturn(this, (Checkbox.__proto__ || Object.getPrototypeOf(Checkbox)).call(this));
        _this7._text = text; _this7._onChange = onChange; _this7._isChecked = false; _this7._height = 11;
        return _this7;
    }
    _createClass(Checkbox, [{
        key: "setChecked",
        value: function setChecked(isChecked) { this._isChecked = isChecked; this.requestSync(); }
    }, {
        key: "_getDescription",
        value: function _getDescription() {
            var _this8 = this;
            var pos = this._getWindowPixelPosition();
            return {
                type: "checkbox", x: pos.x, y: pos.y, width: this.getPixelWidth(), height: this.getPixelHeight(),
                text: this._text, isChecked: this._isChecked,
                onChange: function onChange(val) { _this8._isChecked = val; if (_this8._onChange) _this8._onChange(val); }
            };
        }
    }]);
    return Checkbox;
}(Element);

var Oui = { Window: Window, GroupBox: GroupBox, Widgets: { Label: Label, Checkbox: Checkbox } };

var BooleanOptions = ["allowArbitraryRideTypeChanges", "allowHotExtras", "allowLoadingWithIncompatibleStaff", "disableAllBreakdowns", "disableGuestGeneration", "disableLittering", "disableSupportLimits", "disableVandalism", "enableAllAppearances", "enableChainLiftOnAllTracks", "enableFastLiftHill", "enableSandboxMode", "freezeGuestNeeds", "ignoreGuestHappiness", "ignoreGuestHunger", "ignoreGuestThirst", "ignoreRideIntensity", "ignoreRideReliability", "infiniteBudget", "noBrakeFailure", "noCash", "noMoney", "unlockAllObjects"];

// DICIONÁRIO DE TRADUÇÃO DOS CHEATS
var Translations = {
    "allowArbitraryRideTypeChanges": "Permitir mudar tipo de atração",
    "allowHotExtras": "Permitir extras quentes (comida)",
    "allowLoadingWithIncompatibleStaff": "Carregar com staff incompatível",
    "disableAllBreakdowns": "Desativar todas as quebras",
    "disableGuestGeneration": "Desativar geração de visitantes",
    "disableLittering": "Desativar lixo no chão",
    "disableSupportLimits": "Desativar limites de suporte",
    "disableVandalism": "Desativar vandalismo",
    "enableAllAppearances": "Habilitar todas as aparências",
    "enableChainLiftOnAllTracks": "Corrente de subida em todos trilhos",
    "enableFastLiftHill": "Subida rápida",
    "enableSandboxMode": "Modo Sandbox",
    "freezeGuestNeeds": "Congelar necessidades dos visitantes",
    "ignoreGuestHappiness": "Ignorar felicidade dos visitantes",
    "ignoreGuestHunger": "Ignorar fome dos visitantes",
    "ignoreGuestThirst": "Ignorar sede dos visitantes",
    "ignoreRideIntensity": "Ignorar intensidade das atrações",
    "ignoreRideReliability": "Ignorar confiabilidade das atrações",
    "infiniteBudget": "Orçamento infinito",
    "noBrakeFailure": "Sem falha nos freios",
    "noCash": "Sem dinheiro vivo",
    "noMoney": "Sem dinheiro (Tudo Grátis)",
    "unlockAllObjects": "Desbloquear todos os objetos"
};

var settings = {};
var isActive = context.sharedStorage.get("Oli414.CheatSave.Active", false);

for (var i = 0; i < BooleanOptions.length; i++) {
    var key = BooleanOptions[i];
    settings[key] = context.sharedStorage.get("Oli414.CheatSave." + key, false);
    if (isActive) cheats[key] = settings[key];
}

function main() {
    var window = new Oui.Window("CheatSaver", "Cheat Saver (PT-BR)");
    window.setWidth(220); // Aumentei um pouco para caber os nomes traduzidos

    var activeCheckbox = new Oui.Widgets.Checkbox("Ativo", function (value) {
        isActive = value;
        context.sharedStorage.set("Oli414.CheatSave.Active", value);
    });
    activeCheckbox.setChecked(isActive);
    activeCheckbox.setMargins(0, 4, 0, 0);
    window.addChild(activeCheckbox);

    var label = new Oui.Widgets.Label("Ativa ao carregar o mapa.");
    label.setMargins(0, 12, 0, 0);
    window.addChild(label);

    label = new Oui.Widgets.Label("Escolha os cheats padrão:");
    label.setMargins(0, 6, 0, 0);
    window.addChild(label);

    var currentGroupBox = new Oui.GroupBox("Geral");
    window.addChild(currentGroupBox);

    var _loop = function _loop(_i3) {
        if (_i3 == 7) {
            currentGroupBox = new Oui.GroupBox("Parque");
            window.addChild(currentGroupBox);
        } else if (_i3 == 11) {
            currentGroupBox = new Oui.GroupBox("Atrações");
            window.addChild(currentGroupBox);
        }
        var key = BooleanOptions[_i3];
        
        // Aqui ele usa o dicionário de tradução que criei acima
        var displayName = Translations[key] || key;

        var checkBox = new Oui.Widgets.Checkbox(displayName, function (value) {
            settings[key] = value;
            context.sharedStorage.set("Oli414.CheatSave." + key, value);
            if (isActive) cheats[key] = value;
        });
        checkBox.setChecked(settings[key]);
        currentGroupBox.addChild(checkBox);
    };

    for (var _i3 = 0; _i3 < BooleanOptions.length; _i3++) {
        _loop(_i3);
    }

    ui.registerMenuItem("Cheat Saver (PT-BR)", function () {
        window.open();
    });
}

registerPlugin({
    name: "Cheat Saver",
    version: "1.1",
    authors: ["Oli414"],
    type: "remote",
    licence: "MIT",
    main: main
});