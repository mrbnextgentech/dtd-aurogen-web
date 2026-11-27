(function ($) {
    "use strict";

    var pxl_tts_generator_handler = function ($scope, $) {
        var $el = $scope.find('.pxl-tts-generator');
        var $textarea = $el.find('.pxl-tts-textarea');
        var $counterCurrent = $el.find('.pxl-tts-char-counter .current');
        var $generateBtn = $el.find('.pxl-tts-generate-btn');
        var $loader = $generateBtn.find('.pxl-tts-loader');
        var $btnText = $generateBtn.find('span');
        var $resultMsg = $el.find('.pxl-tts-result-msg');
        var $tabs = $el.find('.pxl-tts-tab');
        var $panels = $el.find('.pxl-tts-panel');

        var barData = [
            { h: 31, z: 'played' }, { h: 16, z: 'played' }, { h: 16, z: 'played' }, { h: 16, z: 'played' }, { h: 6, z: 'played' },
            { h: 31, z: 'played' }, { h: 22, z: 'played' }, { h: 6, z: 'played' }, { h: 18, z: 'played' }, { h: 18, z: 'played' },
            { h: 22, z: 'played' }, { h: 6, z: 'played' }, { h: 6, z: 'played' }, { h: 6, z: 'played' }, { h: 14, z: 'played' },
            { h: 20, z: 'played' }, { h: 26, z: 'played' },
            { h: 14, z: 'current' }, { h: 6, z: 'current' }, { h: 6, z: 'current' }, { h: 6, z: 'current' }, { h: 18, z: 'current' },
            { h: 28, z: 'unplayed' }, { h: 31, z: 'unplayed' }, { h: 20, z: 'unplayed' }, { h: 18, z: 'unplayed' }, { h: 6, z: 'unplayed' },
            { h: 6, z: 'unplayed' }, { h: 14, z: 'unplayed' }, { h: 14, z: 'unplayed' }, { h: 31, z: 'unplayed' }, { h: 6, z: 'unplayed' },
            { h: 6, z: 'unplayed' }, { h: 24, z: 'unplayed' }, { h: 20, z: 'unplayed' }, { h: 6, z: 'unplayed' }, { h: 20, z: 'unplayed' },
            { h: 28, z: 'unplayed' }, { h: 14, z: 'unplayed' }
        ];

        var currentAudio = null;
        var $currentPlayingCard = null;

        function initWaveform($container) {
            var $wf = $container.find('.waveform');
            if (!$wf.length) return;

            $wf.empty();
            barData.forEach(function (d, i) {
                var $bar = $('<div class="bar ' + d.z + '"></div>');
                $bar.css('height', d.h + 'px');

                if (d.z === 'current') {
                    $bar.css('opacity', 1 - (i - 15) / 9 * 0.45);
                }
                if (d.z === 'unplayed') {
                    var fade = 1 - (i - 21) / (barData.length - 21) * 0.55;
                    $bar.css('opacity', Math.max(0.3, fade));
                }
                $wf.append($bar);
            });

            var $playBtn = $container.find('.play-btn');
            var $playIcon = $playBtn.find('.play-icon');
            var $pauseIcon = $playBtn.find('.pause-icon');
            var $wfIcon = $container.find('.voice-waveform-icon');
            var audioUrl = $container.data('audio-url');
            var audio = null;
            var playing = false;

            function formatTime(seconds) {
                var mins = Math.floor(seconds / 60);
                var secs = Math.floor(seconds % 60);
                return mins + '.' + (secs < 10 ? '0' : '') + secs;
            }

            if (audioUrl) {
                audio = new Audio(audioUrl);
                audio.addEventListener('loadedmetadata', function() {
                    var formatted = formatTime(audio.duration);
                    $container.find('.voice-duration').text(formatted);
                });
                audio.addEventListener('ended', function() {
                    playing = false;
                    updateUI();
                });
            }

            function updateUI() {
                $playIcon.toggle(!playing);
                $pauseIcon.toggle(playing);
                $wfIcon.toggleClass('active', playing);
                $container.toggleClass('playing', playing);

                var $bars = $wf.find('.bar.played, .bar.current');
                if (playing) {
                    $bars.each(function () {
                        var dur = (0.5 + Math.random() * 0.5).toFixed(2);
                        var delay = (Math.random() * 0.3).toFixed(2);
                        $(this).css('animation', 'pulse ' + dur + 's ' + delay + 's ease-in-out infinite');
                    });
                } else {
                    $bars.css('animation', 'none');
                }
            }

            $playBtn.off('click').on('click', function (e) {
                e.preventDefault();

                if (playing) {
                    playing = false;
                    if (audio) audio.pause();
                } else {
                    // Stop any existing playback
                    if ($currentPlayingCard && $currentPlayingCard[0] !== $container[0]) {
                        $currentPlayingCard.find('.play-btn').trigger('click');
                    }

                    playing = true;
                    if (audio) {
                        audio.play();
                        currentAudio = audio;
                        $currentPlayingCard = $container;
                    }
                }
                updateUI();
            });
        }

        // Layout 2 & 3 Initialization
        if ($el.hasClass('pxl-tts-layout-2')) {
            initWaveform($el);
        }
        
        if ($el.hasClass('pxl-tts-layout-3')) {
            $el.find('.pxl-tts-voice-card').each(function() {
                initWaveform($(this));
            });
        }

        // --- Common Handlers (mostly for Layout 1) ---

        // Character Counter
        $textarea.on('input', function () {
            var len = $(this).val().length;
            $counterCurrent.text(len);
        });

        // Tab Switching
        $tabs.on('click', function () {
            var tab = $(this).data('tab');
            $tabs.removeClass('active');
            $(this).addClass('active');

            $panels.removeClass('active');
            $el.find('#' + tab + '-panel').addClass('active');
        });

        // Dropdown Toggle
        $el.find('.pxl-tts-selected').on('click', function (e) {
            e.stopPropagation();
            $el.find('.pxl-tts-dropdown').not($(this).next('.pxl-tts-dropdown')).removeClass('active');
            $(this).next('.pxl-tts-dropdown').toggleClass('active');
        });

        $(document).on('click', function () {
            $el.find('.pxl-tts-dropdown').removeClass('active');
        });

        $el.find('.pxl-tts-dropdown li').on('click', function () {
            var val = $(this).data('value');
            var $wrap = $(this).closest('.pxl-tts-select-wrap');
            var $selected = $wrap.find('.pxl-tts-selected');

            if ($wrap.hasClass('pxl-tts-lang-select')) {
                var flag = $(this).find('.flag').html();
                var langCode = $(this).data('value');
                var text = $(this).clone().children().remove().end().text().trim();

                $selected.find('.flag').html(flag);
                $selected.find('.label').text(text);

                // Filter voices
                var $voiceWrap = $el.find('.pxl-tts-voice-select');
                var $voiceItems = $voiceWrap.find('.pxl-tts-dropdown li');

                $voiceItems.hide();
                var $matchingVoices = $voiceItems.filter(function () {
                    return $(this).data('lang') === langCode;
                });

                if ($matchingVoices.length > 0) {
                    $matchingVoices.show();
                } else {
                    $voiceItems.show();
                }
            } else if ($wrap.hasClass('pxl-tts-voice-select')) {
                var text = $(this).clone().children().remove().end().text().trim();
                var imgUrl = $(this).data('img');
                var $voiceImg = $selected.find('.voice-img');

                $selected.find('.label').text(text);
                if (imgUrl) {
                    $voiceImg.html('<img src="' + imgUrl + '" alt="' + text + '">');
                } else {
                    $voiceImg.html('<i class="bi-person-circle"></i>');
                }
            }
            $wrap.find('.pxl-tts-dropdown').removeClass('active');
        });

        // Generate Simulation (Layout 1)
        $generateBtn.on('click', function () {
            if ($generateBtn.hasClass('loading')) return;

            var val = $textarea.val();
            if (!val.trim()) {
                alert('Please enter some text!');
                return;
            }

            $generateBtn.addClass('loading');
            $btnText.css('opacity', '0.2');

            // Simulation delay
            setTimeout(function () {
                $generateBtn.removeClass('loading');
                $btnText.css('opacity', '1');

                if ($resultMsg.length) {
                    $resultMsg.fadeIn().css('display', 'flex');
                    initWaveform($resultMsg);
                }
            }, 1800);
        });
    };

    $(window).on('elementor/frontend/init', function () {
        elementorFrontend.hooks.addAction('frontend/element_ready/pxl_ai_tts_generator.default', pxl_tts_generator_handler);
    });

})(jQuery);
