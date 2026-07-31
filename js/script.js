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
    if (offsetX === undefined || offsetX === null) offsetX = 0.5;
    if (offsetY === undefined || offsetY === null) offsetY = 0.5;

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
    var img2 = new Image();
    var imgReady = false;
    var img2Ready = false;
    var imageRatio = "wide";
    var merchDraw = false;
    var tickerScrollX = 0;
    var previewAnimId = null;
    var lastPreviewFrame = 0;
    var bgCrossfade = 0;
    var bgCycleStart = 0;
    var exportClockTime = null;
    var isExportingGif = false;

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

    var imageLoader2 = document.getElementById('imageLoader2');
    if (imageLoader2) {
        imageLoader2.addEventListener('change', handleImage2, false);
        imageLoader2.addEventListener('change', function (e) {
            var hint = document.getElementById('file-name-hint-2');
            if (hint && e.target.files && e.target.files[0]) {
                hint.textContent = e.target.files[0].name;
            }
        });
    }

    var bg2Remove = document.getElementById('bg2-remove');
    if (bg2Remove) {
        bg2Remove.addEventListener('click', clearBackground2, false);
    }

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
    var gvtimesLogoImg = new Image();

    function onLogoAssetLoad() {
        scheduleDraw();
    }

    logoImg.onload = onLogoAssetLoad;
    logoImg.src = 'img/GVRP.png';
    gvtimesLogoImg.onload = onLogoAssetLoad;
    gvtimesLogoImg.src = 'img/GVTimes.png';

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
        background: {
            offsetX: 0.5,
            offsetY: 0.5
        },
        background2: {
            offsetX: 0.5,
            offsetY: 0.5
        },
        livePosition: {
            offsetX: 0,
            offsetY: 0
        }
    };
    const FONT_DISPLAY = '"Oswald", sans-serif';
    const FONT_UI = '"Inter", sans-serif';
    const NEWS_GROUP_SIZE = 0.72;
    const LOWER_THIRD_ROW_GAP = 0;
    const TICKER_CRAWL_SPEED = 55;
    const BG_HOLD_MS = 4500;
    const BG_FADE_MS = 2500;
    const GIF_EXPORT_SCALE = 0.5;
    const GIF_EXPORT_FPS = 8;
    const GIF_EXPORT_QUALITY = 24;
    const EXPORT_BG_HOLD_MS = 600;
    const EXPORT_BG_FADE_MS = 1200;

    function isBackgroundLoaded(image, readyFlag) {
        return readyFlag && image.src && image.complete && image.naturalWidth > 0;
    }

    function hasDualBackground() {
        return isBackgroundLoaded(img, imgReady) && isBackgroundLoaded(img2, img2Ready);
    }

    function resetBackgroundPanControls(prefix, settings) {
        var panX = document.getElementById(prefix + '-pan-x');
        var panY = document.getElementById(prefix + '-pan-y');
        settings.offsetX = 0.5;
        settings.offsetY = 0.5;
        if (panX) {
            panX.value = 50;
            updateRangeDisplay(prefix + '-pan-x');
        }
        if (panY) {
            panY.value = 50;
            updateRangeDisplay(prefix + '-pan-y');
        }
    }

    function getBgCrossfadeAt(elapsed) {
        const hold = BG_HOLD_MS;
        const fade = BG_FADE_MS;
        const cycle = (hold * 2) + (fade * 2);
        const t = elapsed % cycle;

        if (t < hold) {
            return 0;
        }
        if (t < hold + fade) {
            return (t - hold) / fade;
        }
        if (t < hold + fade + hold) {
            return 1;
        }
        return 1 - ((t - hold - fade - hold) / fade);
    }

    function getBgCrossfade(now) {
        return getBgCrossfadeAt(now - bgCycleStart);
    }

    function getExportBgCrossfadeAt(elapsed) {
        const hold = EXPORT_BG_HOLD_MS;
        const fade = EXPORT_BG_FADE_MS;
        const cycle = (hold * 2) + (fade * 2);
        const t = elapsed % cycle;

        if (t < hold) {
            return 0;
        }
        if (t < hold + fade) {
            return (t - hold) / fade;
        }
        if (t < hold + fade + hold) {
            return 1;
        }
        return 1 - ((t - hold - fade - hold) / fade);
    }

    function applyExportAnimationState(elapsedMs) {
        if (elementSettings.ticker.visible) {
            tickerScrollX = (TICKER_CRAWL_SPEED * elapsedMs) / 1000;
        }
        if (hasDualBackground()) {
            bgCrossfade = getExportBgCrossfadeAt(elapsedMs);
        } else {
            bgCrossfade = 0;
        }
    }

    function isAnimatedExport() {
        return elementSettings.ticker.visible || hasDualBackground();
    }

    function getExportDurationMs() {
        if (hasDualBackground()) {
            return (EXPORT_BG_HOLD_MS * 2) + (EXPORT_BG_FADE_MS * 2);
        }
        if (elementSettings.ticker.visible) {
            return 3500;
        }
        return 100;
    }

    function getExportClockTime() {
        var now = new Date();
        var h = now.getHours();
        var m = now.getMinutes();
        if (h < 10) h = '0' + h;
        if (m < 10) m = '0' + m;
        return h + ':' + m;
    }

    function drawBackgroundPlates(cw, ch) {
        const plate1 = isBackgroundLoaded(img, imgReady);
        const plate2 = isBackgroundLoaded(img2, img2Ready);

        if (!plate1 && !plate2) {
            return;
        }

        if (!hasDualBackground()) {
            const activeImg = plate1 ? img : img2;
            const settings = plate1 ? elementSettings.background : elementSettings.background2;
            drawImageProp(
                context, activeImg, 0, 0, cw, ch,
                settings.offsetX,
                settings.offsetY
            );
            return;
        }

        context.save();
        context.globalAlpha = 1 - bgCrossfade;
        drawImageProp(
            context, img, 0, 0, cw, ch,
            elementSettings.background.offsetX,
            elementSettings.background.offsetY
        );
        context.globalAlpha = bgCrossfade;
        drawImageProp(
            context, img2, 0, 0, cw, ch,
            elementSettings.background2.offsetX,
            elementSettings.background2.offsetY
        );
        context.globalAlpha = 1;
        context.restore();
    }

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
        context.fillText('BREAKING NEWS', x + (w / 2), y + (h / 2));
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
        context.fillRect(x, y, 6, h);

        const padX = 36;
        const padY = 10;
        const maxWidth = w - (padX * 2);
        const maxFontSize = 52 * elementSettings.headline.textScale;
        const fontSize = getOptimalFontSize(text.toUpperCase(), maxWidth, h - (padY * 2), 20, maxFontSize, 'Oswald');

        context.font = '700 ' + fontSize + 'px ' + FONT_DISPLAY;
        context.fillStyle = elementSettings.headline.textColor;
        const lines = wrapText(text.toUpperCase(), maxWidth, fontSize, 'Oswald');
        const lineHeight = fontSize * 1.2;
        const totalTextHeight = lines.length * lineHeight;
        let textY = y + (h - totalTextHeight) / 2 + fontSize * 0.85 + 4;

        const textX = x + 6 + padX;
        context.textAlign = 'left';
        lines.forEach(function (line, index) {
            context.fillText(line, textX, textY + (index * lineHeight));
        });
        context.textAlign = 'left';
    }

    function drawClockBox(x, y, w, h, timeText) {
        withShadow(function () {
            context.fillStyle = elementSettings.clock.bgColor1;
            context.fillRect(x, y, w, h);
        }, 'rgba(0,0,0,0.4)', 10, 3);

        // LIVE indicator
        const dotR = Math.max(2, h * 0.045);
        const dotX = x + w * 0.16;
        const dotY = y + h * 0.28;
        context.fillStyle = '#ef4444';
        context.beginPath();
        context.arc(dotX, dotY, dotR, 0, Math.PI * 2);
        context.fill();

        const liveSize = Math.max(7, Math.round(h * 0.12));
        context.font = '600 ' + liveSize + 'px ' + FONT_DISPLAY;
        context.fillStyle = '#fca5a5';
        context.textAlign = 'left';
        context.textBaseline = 'middle';
        context.fillText('LIVE', dotX + dotR + 4, dotY);

        const clockFontSize = Math.max(15, Math.round(h * 0.38));
        context.font = '700 ' + clockFontSize + 'px ' + FONT_UI;
        context.fillStyle = elementSettings.clock.textColor;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(timeText, x + (w / 2), y + (h * 0.7));
        context.textAlign = 'left';
        context.textBaseline = 'alphabetic';
    }

    function drawTickerBox(x, y, w, h, text, scrollOffset) {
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
        context.fillRect(x, y + 8, 1, h - 16);

        const padX = 20;
        const baseFont = parseInt(positions[imageRatio].tickerText.font) * elementSettings.ticker.textScale;
        const fontSize = Math.min(baseFont, Math.max(13, Math.round(h * 0.38)));
        const displayText = text.toUpperCase();

        context.save();
        context.beginPath();
        context.rect(x, y, w, h);
        context.clip();

        context.font = '600 ' + fontSize + 'px ' + FONT_UI;
        context.fillStyle = elementSettings.ticker.textColor;
        context.textAlign = 'left';
        context.textBaseline = 'middle';

        const textWidth = context.measureText(displayText).width;
        const gap = Math.max(60, w * 0.08);
        const segmentWidth = textWidth + gap;
        const offset = scrollOffset % segmentWidth;
        let drawX = x + padX - offset;

        while (drawX < x + w + segmentWidth) {
            context.fillText(displayText, drawX, y + (h / 2));
            drawX += segmentWidth;
        }

        context.restore();
        context.textAlign = 'left';
        context.textBaseline = 'alphabetic';
    }

    function drawChannelLogo(w, h) {
        if (!logoImg.complete || !gvtimesLogoImg.complete) {
            return;
        }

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

        const innerH = badgeH - 16;
        const shieldInset = 9;
        const gvtimesSize = Math.round(innerH * 0.8);
        const gvrpSize = Math.round(innerH * 0.32);

        const gvtimesX = badgeX + ((badgeW - gvtimesSize) / 2);
        const gvtimesY = badgeY + ((badgeH - gvtimesSize) / 2);
        const gvrpX = badgeX + shieldInset;
        const gvrpY = badgeY + badgeH - gvrpSize - shieldInset;

        context.globalAlpha = 0.98;
        context.drawImage(
            gvtimesLogoImg,
            gvtimesX,
            gvtimesY,
            gvtimesSize,
            gvtimesSize
        );
        context.drawImage(
            logoImg,
            gvrpX,
            gvrpY,
            gvrpSize,
            gvrpSize
        );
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
        if (this.checked) {
            ensurePreviewAnimation();
        } else if (!hasDualBackground()) {
            stopPreviewAnimation();
            drawScreen();
        } else {
            ensurePreviewAnimation();
        }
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

    addControl('bg-pan-x', 'input', function() {
        elementSettings.background.offsetX = parseFloat(this.value) / 100;
        updateRangeDisplay('bg-pan-x');
        drawScreen();
    });
    addControl('bg-pan-y', 'input', function() {
        elementSettings.background.offsetY = parseFloat(this.value) / 100;
        updateRangeDisplay('bg-pan-y');
        drawScreen();
    });

    addControl('bg2-pan-x', 'input', function() {
        elementSettings.background2.offsetX = parseFloat(this.value) / 100;
        updateRangeDisplay('bg2-pan-x');
        drawScreen();
    });
    addControl('bg2-pan-y', 'input', function() {
        elementSettings.background2.offsetY = parseFloat(this.value) / 100;
        updateRangeDisplay('bg2-pan-y');
        drawScreen();
    });

    const fontsReady = Promise.all([
        document.fonts.load('700 48px Oswald'),
        document.fonts.load('600 24px Inter')
    ]).catch(function () {});

    function scheduleDraw() {
        fontsReady.then(function () {
            drawScreen();
            ensurePreviewAnimation();
        });
    }

    function stopPreviewAnimation() {
        if (previewAnimId) {
            cancelAnimationFrame(previewAnimId);
            previewAnimId = null;
        }
        lastPreviewFrame = 0;
    }

    function shouldRunPreviewAnimation() {
        return elementSettings.ticker.visible || hasDualBackground();
    }

    function ensurePreviewAnimation() {
        if (!shouldRunPreviewAnimation()) {
            stopPreviewAnimation();
            bgCrossfade = 0;
            return;
        }
        if (previewAnimId) {
            return;
        }
        if (hasDualBackground()) {
            bgCycleStart = performance.now();
        }

        function tick(now) {
            if (!shouldRunPreviewAnimation()) {
                stopPreviewAnimation();
                bgCrossfade = 0;
                drawScreen();
                return;
            }
            if (!lastPreviewFrame) {
                lastPreviewFrame = now;
            }
            const delta = Math.min((now - lastPreviewFrame) / 1000, 0.05);
            lastPreviewFrame = now;

            if (elementSettings.ticker.visible) {
                tickerScrollX += TICKER_CRAWL_SPEED * delta;
            }
            if (hasDualBackground()) {
                bgCrossfade = getBgCrossfade(now);
            } else {
                bgCrossfade = 0;
            }

            drawScreen();
            previewAnimId = requestAnimationFrame(tick);
        }

        previewAnimId = requestAnimationFrame(tick);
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
        drawBackgroundPlates(cw, ch);

        drawVignette(cw, ch);
        drawTopBar(cw);

        // --- News lower third layout (full-width bottom stack) ---
        let size = NEWS_GROUP_SIZE;
        let newsGroupWidth = cw;
        let newsGroupX = 0;

        let clockBoxW = Math.round(currentPos.clockBox.w * elementSettings.clock.scale * size);
        let clockBoxH = Math.round(currentPos.clockBox.h * elementSettings.clock.scale * size);
        let tickerBoxH = Math.round(currentPos.tickerBox.h * elementSettings.ticker.scale * size);
        let headlineBoxHeight = Math.round(96 * elementSettings.headline.scale * size);
        let breakingBoxH = Math.round(currentPos.breakingBox.h * elementSettings.breaking.scale * size);

        let clockWidth = elementSettings.clock.visible ? clockBoxW : 0;
        let tickerBoxW = 0;
        if (elementSettings.ticker.visible) {
            tickerBoxW = newsGroupWidth - clockWidth;
        }

        let bottomRowHeight = 0;
        if (elementSettings.clock.visible || elementSettings.ticker.visible) {
            bottomRowHeight = Math.max(
                elementSettings.clock.visible ? clockBoxH : 0,
                elementSettings.ticker.visible ? tickerBoxH : 0
            );
        }

        let stackY = ch + elementSettings.newsGroup.offsetY;
        let clockTickerY = stackY - bottomRowHeight;
        stackY = clockTickerY;

        let headlineY = 0;
        if (elementSettings.headline.visible) {
            stackY -= LOWER_THIRD_ROW_GAP;
            headlineY = stackY - headlineBoxHeight;
            stackY = headlineY;
        }

        let breakingY = 0;
        if (elementSettings.breaking.visible) {
            stackY -= LOWER_THIRD_ROW_GAP;
            breakingY = stackY - breakingBoxH;
        }

        let headlineBoxWidth = newsGroupWidth;
        let breakingBoxW = newsGroupWidth;

        drawBottomScrim(cw, ch, (breakingY || headlineY || clockTickerY) - 80);

        // Layer 1: Clock + Ticker
        if (elementSettings.clock.visible) {
            var timeText = exportClockTime;
            if (!timeText) {
                today = new Date();
                var m = today.getMinutes();
                var h = today.getHours();
                if (h < 10) h = '0' + h;
                if (m < 10) m = '0' + m;
                timeText = h + ':' + m;
            }
            drawClockBox(newsGroupX + elementSettings.newsGroup.offsetX, clockTickerY, clockBoxW, clockBoxH, timeText);
        }

        if (elementSettings.ticker.visible) {
            let tickerX = newsGroupX + elementSettings.newsGroup.offsetX + clockWidth;
            drawTickerBox(tickerX, clockTickerY, tickerBoxW, tickerBoxH, tickermessage, tickerScrollX);
        }

        // Layer 2: Headline
        if (elementSettings.headline.visible) {
            drawHeadlineBar(newsGroupX + elementSettings.newsGroup.offsetX, headlineY, headlineBoxWidth, headlineBoxHeight, message);
        }

        // Layer 3: Breaking News
        if (elementSettings.breaking.visible) {
            drawBreakingBanner(newsGroupX + elementSettings.newsGroup.offsetX, breakingY, breakingBoxW, breakingBoxH);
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
        tickerScrollX = 0;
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
        if (!e.target.files || !e.target.files[0]) {
            return;
        }
        var reader = new FileReader();
        reader.onload = function (event) {
            img.onload = function () {
                imgReady = true;
                resetBackgroundPanControls('bg', elementSettings.background);
                var bgControls = document.getElementById('bg-position-controls');
                if (bgControls) {
                    bgControls.hidden = false;
                }
                if (hasDualBackground()) {
                    bgCycleStart = performance.now();
                }
                drawScreen();
                ensurePreviewAnimation();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(e.target.files[0]);
    }

    function handleImage2(e) {
        if (!e.target.files || !e.target.files[0]) {
            return;
        }
        var reader = new FileReader();
        reader.onload = function (event) {
            img2.onload = function () {
                img2Ready = true;
                resetBackgroundPanControls('bg2', elementSettings.background2);
                var bgControls = document.getElementById('bg2-position-controls');
                if (bgControls) {
                    bgControls.hidden = false;
                }
                if (hasDualBackground()) {
                    bgCycleStart = performance.now();
                    bgCrossfade = 0;
                }
                drawScreen();
                ensurePreviewAnimation();
            };
            img2.src = event.target.result;
        };
        reader.readAsDataURL(e.target.files[0]);
    }

    function clearBackground2() {
        img2Ready = false;
        img2.src = '';
        bgCrossfade = 0;
        resetBackgroundPanControls('bg2', elementSettings.background2);

        var hint = document.getElementById('file-name-hint-2');
        if (hint) {
            hint.textContent = 'Optional · crossfades with plate 1';
        }
        var bgControls = document.getElementById('bg2-position-controls');
        if (bgControls) {
            bgControls.hidden = true;
        }
        if (imageLoader2) {
            imageLoader2.value = '';
        }

        drawScreen();
        ensurePreviewAnimation();
    }


    var button = document.getElementById('btn-download');

    function exportGif() {
        if (isExportingGif) {
            return;
        }
        if (typeof GIF === 'undefined') {
            window.alert('GIF export could not start. Please refresh and try again.');
            return;
        }

        isExportingGif = true;
        var originalHtml = button.innerHTML;
        button.classList.add('button--busy');
        button.innerHTML = 'Exporting GIF...';
        stopPreviewAnimation();

        var currentPos = positions[imageRatio];
        var cw = currentPos.canvasWidth;
        var ch = currentPos.canvasHeight;
        var exportW = Math.round(cw * GIF_EXPORT_SCALE);
        var exportH = Math.round(ch * GIF_EXPORT_SCALE);
        var frameDelay = Math.round(1000 / GIF_EXPORT_FPS);
        var durationMs = getExportDurationMs();
        var totalFrames = Math.max(1, Math.round(durationMs / frameDelay));
        exportClockTime = getExportClockTime();

        var exportCanvas = document.createElement('canvas');
        exportCanvas.width = exportW;
        exportCanvas.height = exportH;
        var exportCtx = exportCanvas.getContext('2d');

        var gif = new GIF({
            workers: 2,
            quality: GIF_EXPORT_QUALITY,
            width: exportW,
            height: exportH,
            workerScript: 'js/gif.worker.js',
            repeat: 0
        });

        function finishExport() {
            exportClockTime = null;
            isExportingGif = false;
            button.classList.remove('button--busy');
            button.innerHTML = originalHtml;
            ensurePreviewAnimation();
        }

        function captureFrame(frameIndex) {
            if (frameIndex >= totalFrames) {
                gif.on('finished', function (blob) {
                    var link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = 'breaking-news.gif';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setTimeout(function () {
                        URL.revokeObjectURL(link.href);
                    }, 1000);
                    finishExport();
                });
                gif.on('abort', function () {
                    finishExport();
                    window.alert('GIF export failed. Please try again.');
                });
                gif.render();
                return;
            }

            applyExportAnimationState(frameIndex * frameDelay);
            drawScreen();
            exportCtx.drawImage(theCanvas, 0, 0, exportW, exportH);
            gif.addFrame(exportCtx, { copy: true, delay: frameDelay });

            setTimeout(function () {
                captureFrame(frameIndex + 1);
            }, 0);
        }

        captureFrame(0);
    }

    $('#btn-download').click(function (e) {
        e.preventDefault();

        if (typeof ga !== 'undefined') {
            ga('send', 'event', 'Break Your Own News', 'Download');
        }

        exportGif();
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
    setInterval(function () {
        updateStudioClocks();
        if (!previewAnimId) {
            drawScreen();
        }
    }, 1000);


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
