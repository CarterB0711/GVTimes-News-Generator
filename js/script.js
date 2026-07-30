window.addEventListener("load", eventWindowLoaded, false);

function eventWindowLoaded() {
    canvasApp();
}

function drawImageProp(context, img, x, y, w, h, offsetX, offsetY) {

    if (arguments.length === 2) {
        x = y = 0;
        w = 1280;
        h = 720;
    }

    /// default offset is center
    offsetX = offsetX ? offsetX : 0.5;
    offsetY = offsetY ? offsetY : 0.5;

    /// keep bounds [0.0, 1.0]
    if (offsetX < 0) offsetX = 0;
    if (offsetY < 0) offsetY = 0;
    if (offsetX > 1) offsetX = 1;
    if (offsetY > 1) offsetY = 1;

    var iw = img.width,
        ih = img.height,
        r = Math.min(w / iw, h / ih),
        nw = iw * r,   /// new prop. width
        nh = ih * r,   /// new prop. height
        cx, cy, cw, ch, ar = 1;

    /// decide which gap to fill
    if (nw < w) ar = w / nw;
    if (nh < h) ar = h / nh;
    nw *= ar;
    nh *= ar;

    /// calc source rectangle
    cw = iw / (nw / w);
    ch = ih / (nh / h);

    cx = (iw - cw) * offsetX;
    cy = (ih - ch) * offsetY;

    /// make sure source rectangle is valid
    if (cx < 0) cx = 0;
    if (cy < 0) cy = 0;
    if (cw > iw) cw = iw;
    if (ch > ih) ch = ih;

    /// fill image in dest. rectangle
    context.drawImage(img, cx, cy, cw, ch, x, y, w, h);
}

function canvasApp() {

    var message = "Something went viral online";
    var tickermessage = "\"Is this really news?\" asks commenter  |  5 million retweets in 1 hour already";
    var img = new Image();
    var imageRatio = "wide";
    var merchDraw = false;

    var theCanvas = document.getElementById("canvasOne");
    var context = theCanvas.getContext("2d");

    var formElement = document.getElementById("textBox");
    formElement.addEventListener("keyup", textBoxChanged, false);

    var formElement2 = document.getElementById("tickerBox");
    formElement2.addEventListener("keyup", textBox2Changed, false);

    var imageLoader = document.getElementById('imageLoader');
    imageLoader.addEventListener('change', handleImage, false);
    imageLoader.addEventListener('change', function (e) {
        var hint = document.getElementById('file-name-hint');
        if (hint && e.target.files && e.target.files[0]) {
            hint.textContent = e.target.files[0].name;
        }
    });

    if (document.querySelector('input[name="imageRatio"]')) {
        document.querySelectorAll('input[name="imageRatio"]').forEach((elem) => {
            elem.addEventListener("change", function (event) {
                imageRatioChanged(event)
            });
        });
    }

    const imgPreview = document.querySelector('.js-merch-preview');

    const positions = {
        portrait: {
            "canvasWidth": 1280,
            "canvasHeight": 2276,
            "liveText": {
                "font": '48px',
                "x": 96,
                "y": 256,
            },
            "liveBox": {
                "x": 80,
                "y": 200,
                "w": 128,
                "h": 80,
            },
            "credit": {
                "font": '52px',
                "x": 680,
                "y": 260,
            },
            "headlineBoxX": 80,
            "headlineBoxY": 2060,
            "headlineTextX": 100,
            "headlineTextY": 2100,
            "clockBox": {
                "x": 80,
                "y": 2160,
                "w": 120,
                "h": 72,
            },
            "clockText": {
                "font": "34px",
                "x": 96,
                "y": 2206,
            },
            "breakingBox": {
                "x": 80,
                "y": 1964,
                "w": 500,
                "h": 96,
            },
            "breakingText": {
                "x": 100,
                "y": 2030,
                "font": '58px',
            },
            "tickerBox": {
                "x": 200,
                "y": 2160,
                "w": 1080,
                "h": 72,
            },
            "tickerText": {
                "font": "34px",
                "x": 220,
                "y": 2206,
            },
        },
        square: {
            "canvasWidth": 1280,
            "canvasHeight": 1280,
            "liveText": {
                "font": '48px',
                "x": 96,
                "y": 116,
            },
            "liveBox": {
                "x": 80,
                "y": 60,
                "w": 128,
                "h": 80,
            },
            "credit": {
                "font": '44px',
                "x": 775,
                "y": 110,
            },
            "headlineBoxX": 80,
            "headlineBoxY": 1060,
            "headlineTextX": 100,
            "headlineTextY": 1100,
            "clockBox": {
                "x": 80,
                "y": 1160,
                "w": 120,
                "h": 72,
            },
            "clockText": {
                "font": "34px",
                "x": 96,
                "y": 1206,
            },
            "breakingBox": {
                "x": 80,
                "y": 964,
                "w": 500,
                "h": 96,
            },
            "breakingText": {
                "x": 100,
                "y": 1030,
                "font": '58px',
            },
            "tickerBox": {
                "x": 200,
                "y": 1160,
                "w": 1080,
                "h": 72,
            },
            "tickerText": {
                "font": "34px",
                "x": 220,
                "y": 1206,
            },
        },
        wide: {
            "canvasWidth": 1280,
            "canvasHeight": 720,
            "liveText": {
                "font": '36px',
                "x": 96,
                "y": 84,
            },
            "liveBox": {
                "x": 80,
                "y": 40,
                "w": 104,
                "h": 60,
            },
            "credit": {
                "font": '38px',
                "x": 850,
                "y": 80,
            },
            "headlineBoxX": 80,
            "headlineBoxY": 540,
            "headlineTextX": 100,
            "headlineTextY": 590,
            "clockBox": {
                "x": 80,
                "y": 640,
                "w": 100,
                "h": 60,
            },
            "clockText": {
                "font": "28px",
                "x": 96,
                "y": 680,
            },
            "breakingBox": {
                "x": 80,
                "y": 460,
                "w": 420,
                "h": 80,
            },
            "breakingText": {
                "x": 100,
                "y": 518,
                "font": '48px',
            },
            "tickerBox": {
                "x": 180,
                "y": 640,
                "w": 1100,
                "h": 60,
            },
            "tickerText": {
                "font": "28px",
                "x": 200,
                "y": 680,
            },
        }
    };

    var imageObj = new Image();
    imageObj.src = 'overlay.png';

    var logoImg = new Image();
    logoImg.onload = function () {
        scheduleDraw();
    };
    logoImg.src = 'img/GVRP.png';

    // Element customization settings
    var elementSettings = {
        breaking: {
            visible: true,
            scale: 1.0,
            textScale: 1.0,
            textColor: '#FFFFFF',
            bgColor1: '#8b0000',
            bgColor2: '#dc2626',
            useGradient: true
        },
        headline: {
            visible: true,
            scale: 1.0,
            textScale: 1.0,
            textColor: '#111827',
            bgColor1: 'rgba(248, 250, 252, 0.96)',
            bgColor2: 'rgba(255, 255, 255, 0.96)',
            useGradient: false
        },
        ticker: {
            visible: true,
            scale: 1.0,
            textScale: 1.0,
            textColor: '#111827',
            bgColor1: '#facc15',
            bgColor2: '#eab308',
            useGradient: true
        },
        clock: {
            visible: true,
            scale: 1.0,
            textScale: 1.0,
            textColor: '#FFFFFF',
            bgColor1: '#0f172a',
            bgColor2: '#0f172a',
            useGradient: false
        },
        live: {
            visible: true,
            scale: 1.0,
            textScale: 1.0,
            textColor: '#FFFFFF',
            bgColor1: 'rgba(194, 21, 15, 1.000)',
            bgColor2: 'rgba(194, 21, 15, 1.000)',
            useGradient: false
        },
        newsGroup: {
            offsetX: 0,
            offsetY: 0
        },
        livePosition: {
            offsetX: 0,
            offsetY: 0
        }
    };
    const FONT_DISPLAY = '"Oswald", sans-serif';
    const FONT_UI = '"Inter", sans-serif';

    function fillRoundRect(x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        context.beginPath();
        context.moveTo(x + r, y);
        context.lineTo(x + w - r, y);
        context.quadraticCurveTo(x + w, y, x + w, y + r);
        context.lineTo(x + w, y + h - r);
        context.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        context.lineTo(x + r, y + h);
        context.quadraticCurveTo(x, y + h, x, y + h - r);
        context.lineTo(x, y + r);
        context.quadraticCurveTo(x, y, x + r, y);
        context.closePath();
        context.fill();
    }

    function withShadow(drawFn, color, blur, offsetY) {
        context.shadowColor = color || 'rgba(0,0,0,0.45)';
        context.shadowOffsetX = 0;
        context.shadowOffsetY = offsetY !== undefined ? offsetY : 4;
        context.shadowBlur = blur !== undefined ? blur : 14;
        drawFn();
        context.shadowBlur = 0;
        context.shadowOffsetY = 0;
    }

    function drawVignette(w, h) {
        const g = context.createRadialGradient(w * 0.5, h * 0.45, h * 0.2, w * 0.5, h * 0.5, h * 0.95);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.38)');
        context.fillStyle = g;
        context.fillRect(0, 0, w, h);
    }

    function drawBottomScrim(w, h, startY) {
        const g = context.createLinearGradient(0, startY, 0, h);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.4, 'rgba(0,0,0,0.5)');
        g.addColorStop(1, 'rgba(0,0,0,0.82)');
        context.fillStyle = g;
        context.fillRect(0, startY, w, h - startY);
    }

    function drawTopBar(w) {
        const barH = 4;
        const g = context.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#7f1d1d');
        g.addColorStop(0.35, '#dc2626');
        g.addColorStop(0.65, '#dc2626');
        g.addColorStop(1, '#7f1d1d');
        context.fillStyle = g;
        context.fillRect(0, 0, w, barH);
    }

    function drawBreakingBanner(x, y, w, h) {
        withShadow(function () {
            if (elementSettings.breaking.useGradient) {
                const grad = context.createLinearGradient(x, y, x + w, y);
                grad.addColorStop(0, elementSettings.breaking.bgColor1);
                grad.addColorStop(0.5, elementSettings.breaking.bgColor2);
                grad.addColorStop(1, elementSettings.breaking.bgColor1);
                context.fillStyle = grad;
            } else {
                context.fillStyle = elementSettings.breaking.bgColor1;
            }
            context.fillRect(x, y, w, h);
        }, 'rgba(0,0,0,0.55)', 16, 5);

        // Left accent wedge
        const wedgeW = Math.min(18, w * 0.04);
        context.fillStyle = 'rgba(255,255,255,0.92)';
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + wedgeW, y);
        context.lineTo(x, y + h);
        context.closePath();
        context.fill();

        // Top highlight
        context.fillStyle = 'rgba(255,255,255,0.12)';
        context.fillRect(x, y, w, 2);

        // Bottom shadow line
        context.fillStyle = 'rgba(0,0,0,0.25)';
        context.fillRect(x, y + h - 1, w, 1);

        const fontSize = parseInt(positions[imageRatio].breakingText.font) * elementSettings.breaking.textScale;
        context.font = '700 ' + fontSize + 'px ' + FONT_DISPLAY;
        context.fillStyle = elementSettings.breaking.textColor;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        if (context.letterSpacing !== undefined) {
            context.letterSpacing = (fontSize * 0.08) + 'px';
        }
        context.fillText('BREAKING NEWS', x + (w / 2), y + (h / 2));
        if (context.letterSpacing !== undefined) {
            context.letterSpacing = '0px';
        }
        context.textAlign = 'left';
        context.textBaseline = 'alphabetic';
    }

    function drawHeadlineBar(x, y, w, h, text) {
        withShadow(function () {
            if (elementSettings.headline.useGradient) {
                const grad = context.createLinearGradient(x, y, x, y + h);
                grad.addColorStop(0, elementSettings.headline.bgColor1);
                grad.addColorStop(1, elementSettings.headline.bgColor2);
                context.fillStyle = grad;
            } else {
                context.fillStyle = elementSettings.headline.bgColor1;
            }
            context.fillRect(x, y, w, h);
        }, 'rgba(0,0,0,0.35)', 12, 3);

        // Red accent stripe
        context.fillStyle = '#dc2626';
        context.fillRect(x, y, 5, h);

        const padX = 24;
        const maxWidth = w - padX - 20;
        const maxFontSize = 46 * elementSettings.headline.textScale;
        const fontSize = getOptimalFontSize(text.toUpperCase(), maxWidth, h - 24, 18, maxFontSize, 'Oswald');

        context.font = '700 ' + fontSize + 'px ' + FONT_DISPLAY;
        context.fillStyle = elementSettings.headline.textColor;
        const lines = wrapText(text.toUpperCase(), maxWidth, fontSize, 'Oswald');
        const lineHeight = fontSize * 1.15;
        const totalTextHeight = lines.length * lineHeight;
        let textY = y + (h - totalTextHeight) / 2 + fontSize * 0.85;

        lines.forEach(function (line, index) {
            context.fillText(line, x + padX, textY + (index * lineHeight));
        });
    }

    function drawClockBox(x, y, w, h, timeText) {
        withShadow(function () {
            context.fillStyle = elementSettings.clock.bgColor1;
            context.fillRect(x, y, w, h);
        }, 'rgba(0,0,0,0.4)', 10, 3);

        // LIVE indicator
        const dotR = Math.max(3, h * 0.06);
        const dotX = x + w * 0.22;
        const dotY = y + h * 0.28;
        context.fillStyle = '#ef4444';
        context.beginPath();
        context.arc(dotX, dotY, dotR, 0, Math.PI * 2);
        context.fill();

        const liveSize = Math.max(10, h * 0.18);
        context.font = '600 ' + liveSize + 'px ' + FONT_DISPLAY;
        context.fillStyle = '#fca5a5';
        context.textAlign = 'left';
        context.textBaseline = 'middle';
        context.fillText('LIVE', dotX + dotR + 5, dotY);

        const clockFontSize = parseInt(positions[imageRatio].clockText.font) * elementSettings.clock.textScale;
        context.font = '700 ' + clockFontSize + 'px ' + FONT_UI;
        context.fillStyle = elementSettings.clock.textColor;
        context.textAlign = 'center';
        context.fillText(timeText, x + (w / 2), y + (h * 0.68));
        context.textAlign = 'left';
        context.textBaseline = 'alphabetic';
    }

    function drawTickerBox(x, y, w, h, text) {
        withShadow(function () {
            if (elementSettings.ticker.useGradient) {
                const grad = context.createLinearGradient(x, y, x, y + h);
                grad.addColorStop(0, elementSettings.ticker.bgColor1);
                grad.addColorStop(1, elementSettings.ticker.bgColor2);
                context.fillStyle = grad;
            } else {
                context.fillStyle = elementSettings.ticker.bgColor1;
            }
            context.fillRect(x, y, w, h);
        }, 'rgba(0,0,0,0.3)', 10, 3);

        // Separator from clock
        context.fillStyle = 'rgba(0,0,0,0.12)';
        context.fillRect(x, y + 6, 1, h - 12);

        const maxWidth = w - 36;
        const maxHeight = h - 16;
        const maxFontSize = parseInt(positions[imageRatio].tickerText.font) * elementSettings.ticker.textScale;
        const fontSize = getOptimalFontSize(text.toUpperCase(), maxWidth, maxHeight, 14, maxFontSize, 'Inter');

        context.font = '600 ' + fontSize + 'px ' + FONT_UI;
        context.fillStyle = elementSettings.ticker.textColor;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text.toUpperCase(), x + (w / 2), y + (h / 2));
        context.textAlign = 'left';
        context.textBaseline = 'alphabetic';
    }

    function drawChannelLogo(w, h) {
        if (!logoImg.complete) return;

        const logoSize = imageRatio === 'wide' ? 88 : (imageRatio === 'square' ? 100 : 112);
        const pad = 20;
        const badgeX = w - logoSize - pad - 12;
        const badgeY = pad + 8;
        const badgeW = logoSize + 24;
        const badgeH = logoSize + 16;

        withShadow(function () {
            context.fillStyle = 'rgba(0,0,0,0.55)';
            fillRoundRect(badgeX, badgeY, badgeW, badgeH, 10);
        }, 'rgba(0,0,0,0.5)', 14, 4);

        context.strokeStyle = 'rgba(255,255,255,0.15)';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(badgeX + 10, badgeY + 10);
        context.lineTo(badgeX + badgeW - 10, badgeY + 10);
        context.stroke();

        context.globalAlpha = 0.98;
        context.drawImage(logoImg, badgeX + 12, badgeY + 8, logoSize, logoSize);
        context.globalAlpha = 1;
    }

    // Function to auto-scale text to fit within a box with word wrapping
    function getOptimalFontSize(text, maxWidth, maxHeight, minFontSize, maxFontSize, fontFamily) {
        let fontSize = maxFontSize;

        while (fontSize >= minFontSize) {
            context.font = "700 " + fontSize + "px " + fontFamily;
            let metrics = context.measureText(text);
            let textWidth = metrics.width;
            let textHeight = fontSize * 1.2;

            if (textWidth <= maxWidth && textHeight <= maxHeight) {
                return fontSize;
            }
            fontSize -= 0.5;
        }
        return minFontSize;
    }

    // Function to wrap text to fit width
    function wrapText(text, maxWidth, fontSize, fontFamily) {
        context.font = "700 " + fontSize + "px " + fontFamily;
        let words = text.split(' ');
        let lines = [];
        let currentLine = '';

        for (let word of words) {
            let testLine = currentLine + (currentLine ? ' ' : '') + word;
            let metrics = context.measureText(testLine);

            if (metrics.width > maxWidth && currentLine !== '') {
                lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) {
            lines.push(currentLine);
        }
        return lines;
    }

    // Helper to add event listener with logging
    function addControl(id, event, callback) {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener(event, callback);
        } else {
            console.error(`✗ Element ${id} NOT FOUND`);
        }
    }

    function updateRangeDisplay(inputId) {
        const input = document.getElementById(inputId);
        const display = document.getElementById(inputId + '-value');
        if (input && display) {
            display.textContent = input.value;
        }
    }

    // BREAKING NEWS CONTROLS
    addControl('breaking-visible', 'change', function() {
        elementSettings.breaking.visible = this.checked;
        drawScreen();
    });
    addControl('breaking-scale', 'input', function() {
        elementSettings.breaking.scale = parseFloat(this.value);
        const display = document.getElementById('breaking-scale-value');
        if (display) display.textContent = this.value;
        drawScreen();
    });
    addControl('breaking-textscale', 'input', function() {
        elementSettings.breaking.textScale = parseFloat(this.value);
        const display = document.getElementById('breaking-textscale-value');
        if (display) display.textContent = this.value;
        drawScreen();
    });
    addControl('breaking-textcolor', 'input', function() {
        elementSettings.breaking.textColor = this.value;
        drawScreen();
    });
    addControl('breaking-bgcolor1', 'input', function() {
        elementSettings.breaking.bgColor1 = this.value;
        drawScreen();
    });
    addControl('breaking-bgcolor2', 'input', function() {
        elementSettings.breaking.bgColor2 = this.value;
        drawScreen();
    });
    addControl('breaking-gradient', 'change', function() {
        elementSettings.breaking.useGradient = this.checked;
        const controls = document.getElementById('breaking-gradient-controls');
        if (controls) controls.style.display = this.checked ? 'block' : 'none';
        drawScreen();
    });

    // HEADLINE CONTROLS
    addControl('headline-visible', 'change', function() {
        elementSettings.headline.visible = this.checked;
        drawScreen();
    });
    addControl('headline-scale', 'input', function() {
        elementSettings.headline.scale = parseFloat(this.value);
        updateRangeDisplay('headline-scale');
        drawScreen();
    });
    addControl('headline-textscale', 'input', function() {
        elementSettings.headline.textScale = parseFloat(this.value);
        updateRangeDisplay('headline-textscale');
        drawScreen();
    });
    addControl('headline-textcolor', 'input', function() {
        elementSettings.headline.textColor = this.value;
        drawScreen();
    });
    addControl('headline-bgcolor1', 'input', function() {
        elementSettings.headline.bgColor1 = this.value;
        drawScreen();
    });
    addControl('headline-bgcolor2', 'input', function() {
        elementSettings.headline.bgColor2 = this.value;
        drawScreen();
    });
    addControl('headline-gradient', 'change', function() {
        elementSettings.headline.useGradient = this.checked;
        const controls = document.getElementById('headline-gradient-controls');
        if (controls) controls.style.display = this.checked ? 'block' : 'none';
        drawScreen();
    });

    // TICKER CONTROLS
    addControl('ticker-visible', 'change', function() {
        elementSettings.ticker.visible = this.checked;
        drawScreen();
    });
    addControl('ticker-scale', 'input', function() {
        elementSettings.ticker.scale = parseFloat(this.value);
        updateRangeDisplay('ticker-scale');
        drawScreen();
    });
    addControl('ticker-textscale', 'input', function() {
        elementSettings.ticker.textScale = parseFloat(this.value);
        updateRangeDisplay('ticker-textscale');
        drawScreen();
    });
    addControl('ticker-textcolor', 'input', function() {
        elementSettings.ticker.textColor = this.value;
        drawScreen();
    });
    addControl('ticker-bgcolor1', 'input', function() {
        elementSettings.ticker.bgColor1 = this.value;
        drawScreen();
    });
    addControl('ticker-bgcolor2', 'input', function() {
        elementSettings.ticker.bgColor2 = this.value;
        drawScreen();
    });
    addControl('ticker-gradient', 'change', function() {
        elementSettings.ticker.useGradient = this.checked;
        const controls = document.getElementById('ticker-gradient-controls');
        if (controls) controls.style.display = this.checked ? 'block' : 'none';
        drawScreen();
    });

    // CLOCK CONTROLS
    addControl('clock-visible', 'change', function() {
        elementSettings.clock.visible = this.checked;
        drawScreen();
    });
    addControl('clock-scale', 'input', function() {
        elementSettings.clock.scale = parseFloat(this.value);
        updateRangeDisplay('clock-scale');
        drawScreen();
    });
    addControl('clock-textscale', 'input', function() {
        elementSettings.clock.textScale = parseFloat(this.value);
        updateRangeDisplay('clock-textscale');
        drawScreen();
    });
    addControl('clock-textcolor', 'input', function() {
        elementSettings.clock.textColor = this.value;
        drawScreen();
    });
    addControl('clock-bgcolor1', 'input', function() {
        elementSettings.clock.bgColor1 = this.value;
        drawScreen();
    });

    // POSITION CONTROLS
    addControl('newsgroup-x', 'input', function() {
        elementSettings.newsGroup.offsetX = parseFloat(this.value);
        const display = document.getElementById('newsgroup-x-value');
        if (display) display.textContent = this.value;
        drawScreen();
    });
    addControl('newsgroup-y', 'input', function() {
        elementSettings.newsGroup.offsetY = parseFloat(this.value);
        const display = document.getElementById('newsgroup-y-value');
        if (display) display.textContent = this.value;
        drawScreen();
    });

    const fontsReady = Promise.all([
        document.fonts.load('700 48px Oswald'),
        document.fonts.load('600 24px Inter')
    ]).catch(function () {});

    function scheduleDraw() {
        fontsReady.then(function () {
            drawScreen();
        });
    }

    scheduleDraw();

    function drawScreen() {

        let currentPos = positions[imageRatio];
        const cw = currentPos.canvasWidth;
        const ch = currentPos.canvasHeight;

        if (merchDraw === true) {
            context.canvas.width = cw * 2;
            context.canvas.height = (ch * 2) + 100;
            context.scale(2, 2);
        }

        // Background
        context.fillStyle = '#1a1a1a';
        context.fillRect(0, 0, cw, ch);

        // Photo
        if (img.src) {
            drawImageProp(context, img, 0, 0, cw, ch);
        }

        drawVignette(cw, ch);
        drawTopBar(cw);

        // --- News lower third layout ---
        let clockBoxW = currentPos.clockBox.w * elementSettings.clock.scale;
        let clockBoxH = currentPos.clockBox.h * elementSettings.clock.scale;
        let tickerBoxW = currentPos.tickerBox.w * elementSettings.ticker.scale;
        let tickerBoxH = currentPos.tickerBox.h * elementSettings.ticker.scale;
        let headlineBoxHeight = 92 * elementSettings.headline.scale;
        let breakingBoxH = (currentPos.breakingBox.h + 8) * elementSettings.breaking.scale;

        let clockWidth = elementSettings.clock.visible ? clockBoxW : 0;
        let tickerWidth = elementSettings.ticker.visible ? tickerBoxW : 0;
        let newsGroupWidth = clockWidth + tickerWidth;
        if (newsGroupWidth === 0) {
            newsGroupWidth = (currentPos.clockBox.w * elementSettings.clock.scale) +
                (currentPos.tickerBox.w * elementSettings.ticker.scale);
        }

        let headlineBoxWidth = newsGroupWidth;
        let breakingBoxW = newsGroupWidth;

        let bottomRowHeight = Math.max(clockBoxH, tickerBoxH);
        let tickerBottomY = ch - 24 + elementSettings.newsGroup.offsetY;
        let clockTickerY = tickerBottomY - bottomRowHeight;
        let headlineY = clockTickerY - headlineBoxHeight;
        let breakingY = headlineY - breakingBoxH;

        let newsGroupX = 48 + elementSettings.newsGroup.offsetX;
        drawBottomScrim(cw, ch, breakingY - 80);

        // Layer 1: Clock + Ticker
        if (elementSettings.clock.visible) {
            today = new Date();
            var m = today.getMinutes();
            var h = today.getHours();
            if (h < 10) h = '0' + h;
            if (m < 10) m = '0' + m;
            drawClockBox(newsGroupX, clockTickerY, clockBoxW, clockBoxH, h + ':' + m);
        }

        if (elementSettings.ticker.visible) {
            let tickerX = newsGroupX + (elementSettings.clock.visible ? clockBoxW : 0);
            drawTickerBox(tickerX, clockTickerY, tickerBoxW, tickerBoxH, tickermessage);
        }

        // Layer 2: Headline
        if (elementSettings.headline.visible) {
            drawHeadlineBar(newsGroupX, headlineY, headlineBoxWidth, headlineBoxHeight, message);
        }

        // Layer 3: Breaking News
        if (elementSettings.breaking.visible) {
            drawBreakingBanner(newsGroupX, breakingY, breakingBoxW, breakingBoxH);
        }

        // Channel logo
        if (merchDraw === true) {
            if (logoImg.complete) {
                let logoSize = 40;
                context.drawImage(logoImg, 10, ch + 10, logoSize, logoSize);
            }
        } else {
            drawChannelLogo(cw, ch);
        }

        if (imgPreview) {
            theCanvas.toBlob(function (blob) {
                const url = URL.createObjectURL(blob);
                imgPreview.src = url;
            });
        }
    }

    function textBoxChanged(e) {
        var target = e.target;
        message = target.value;
        drawScreen();
    }


    function textBox2Changed(e) {
        var target = e.target;
        tickermessage = target.value;
        drawScreen();
    }

    function imageRatioChanged(e) {
        //put a class on the Canvas so you can max-width it in CSS.

        imageRatio = e.target.value;

        context.canvas.width = positions[imageRatio].canvasWidth;
        context.canvas.height = positions[imageRatio].canvasHeight;

        theCanvas.setAttribute('data-ratio', e.target.value)

        drawScreen();
    }

    function handleImage(e) {
        var reader = new FileReader();
        reader.onload = function (event) {
            img.onload = function () {
                drawScreen();
            }
            img.src = event.target.result;
        }
        reader.readAsDataURL(e.target.files[0]);


    }


    var button = document.getElementById('btn-download');

    $('#btn-download').click(function () {

        if (typeof ga !== 'undefined') {
            ga('send', 'event', 'Break Your Own News', 'Download');
        }
        button.href = theCanvas.toDataURL('image/jpeg', 0.9);
    });

    function pad2(n) {
        return n < 10 ? '0' + n : '' + n;
    }

    function updateStudioClocks() {
        var now = new Date();
        var h = pad2(now.getHours());
        var m = pad2(now.getMinutes());
        var s = pad2(now.getSeconds());
        var f = pad2(Math.floor(now.getMilliseconds() / 40));

        var studioClock = document.getElementById('studio-clock');
        if (studioClock) {
            studioClock.textContent = h + ':' + m + ':' + s;
        }

        var monitorTimecode = document.getElementById('monitor-timecode');
        if (monitorTimecode) {
            monitorTimecode.textContent = h + ':' + m + ':' + s + ':' + f;
        }
    }

    updateStudioClocks();
    setInterval(updateStudioClocks, 1000);


    $('#btn-imgur').click(function () {
        share();
    });



    const products = {
        unisex: {
            "item_code": "RNA1",
            "name": "Custom Break Your Own News T-Shirt - Unisex",
            "price": 22,
        },
        womens: {
            "item_code": "RNB14",
            "name": "Custom Break Your Own News T-Shirt - Womens",
            "price": 22,
        },
        mug: {
            "item_code": "RNK25",
            "name": "Custom Break Your Own News Mug",
            "price": 12,
        },
        tote: {
            "item_code": "RNT1",
            "name": "Custom Break Your Own News Tote Bag",
            "price": 14,
        },
    }

   $('.js-buy').click(function () {
       buy($(this).data('product'));
    });

    function buy(product) {

        currentProduct = products[product];

        merchDraw = true;
        drawScreen();

        // Export the base64 image from the canvas
        const base64_image = theCanvas.toDataURL();

        merchDraw = false;
        context.canvas.width = positions[imageRatio].canvasWidth;
        context.canvas.height = positions[imageRatio].canvasHeight;
        drawScreen();

        const apiKey = 'HTmzIMEVKXbR288y08f2RjpWL7F9NT0SG4hAcvt8';

        // Set the fields to submit. image_url is the only required field for the API request. If you want, you can set the product name, description and price. You can also change the product type and colours using item_code and colours. To find an up-to-date list of available options for these fields, visit this endpoint: https://teemill.com/omnis/v3/product/options/
        const options = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                image_url: base64_image,
                item_code: currentProduct.item_code,
                name: currentProduct.name,
                price: currentProduct.price,
                cross_sell: true,
            }),
        };
        // Open a new tab, ready to receive the product URL.
         var newTab = window.open('about:blank', '_blank');
         newTab.document.write(
            "<body style='background-color:#faf9f9;width:100%;height:100%;margin:0;position:relative;'><img src='https://storage.googleapis.com/teemill-dev-image-bucket/doodle2tee_loader.gif' style='position:absolute;top:calc(50% - 100px);left:calc(50% - 100px);'/></body>"
         );

        // Send the API request, and redirect the new tab to the URL that is returned
         fetch('https://teemill.com/omnis/v3/product/create', options)
            .then(response => response.json())
            .then(response => newTab.location.href = response.url)
            .catch(err => console.error(err));
    }

    function share() {
        try {
            var img = theCanvas.toDataURL('image/jpeg', 0.9).split(',')[1];
        } catch (e) {
            var img = theCanvas.toDataURL().split(',')[1];
        }
        $('.upload-response').html('Uploading...');

        // upload to imgur using jquery/CORS
        // https://developer.mozilla.org/En/HTTP_access_control
        $.ajax({
            url: 'https://api.imgur.com/3/image',
            type: 'POST',
            headers: {
                Authorization: 'Client-ID ae18f967d8336e3',
                Accept: 'application/json'
            },
            data: {
                type: 'base64',
                name: 'breakyourownnews.jpg',
                title: 'Break Your Own News',
                caption: 'Made with http://www.breakyourownnews.com/',
                image: img
            },
            success: function (result) {
                if (typeof ga !== 'undefined') {
                    ga('send', 'event', 'Break Your Own News', 'imgur');
                }
                console.dir(result);
                var url = 'https://imgur.com/' + result.data.id;
                var deleteurl = 'https://imgur.com/delete/' + result.data.deletehash;
                $('.upload-response').html("Uploaded! You can find it at <a href='" + url + "'>" + url + "</a><br />If you want to delete your image, save and visit this address: <a href='" + deleteurl + "'>" + deleteurl + "</a>");
            },
            error: function (result) {
                $('.upload-response').html('Couldn\'t upload to imgur - sorry! :(');
            }

        });

    }


}
