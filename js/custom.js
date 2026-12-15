(function ($) {
  "use strict";

  $(document).ready(function () {
    var $window = $(window);
    var didScroll,
      lastScrollTop = 0,
      delta = 5,
      $mainNav = $("#sticky"),
      $mainNavHeight = $mainNav.outerHeight(),
      scrollTop;

    $window.on("scroll", function () {
      didScroll = true;
      scrollTop = $(this).scrollTop();
    });

    setInterval(function () {
      if (didScroll) {
        hasScrolled();
        didScroll = false;
      }
    }, 200);

    function hasScrolled() {
      if (Math.abs(lastScrollTop - scrollTop) <= delta) {
        return;
      }
      if (scrollTop > lastScrollTop && scrollTop > $mainNavHeight) {
        $mainNav.css("top", -$mainNavHeight);
      } else {
        if (scrollTop + $(window).height() < $(document).height()) {
          $mainNav.css("top", 0);
        }
      }
      lastScrollTop = scrollTop;
    }

    //sticky header
    function navbarFixed() {
      if ($("#sticky").length) {
        $(window).scroll(function () {
          var scroll = $(window).scrollTop();
          if (scroll) {
            $("#sticky").addClass("navbar_fixed");
          } else {
            $("#sticky").removeClass("navbar_fixed");
          }
        });
      }
    }
    navbarFixed();

    $(".navbar-nav > li .mobile_dropdown_icon").on("click", function (e) {
      $(this).parent().find("ul").first().toggle(300);
      $(this).parent().siblings().find("ul").hide(300);
    });

    // Desktop navigation: hover intent with a 150 ms close delay, plus ARIA
    // and keyboard support. CSS handles :hover / :focus-within; this only
    // keeps the panel open long enough to move the pointer and reports state.
    var navWide = window.matchMedia("(min-width: 992px)");
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    var $nav = $(".mv-nav-wrap .navbar-nav");

    function navOpen($li) {
      clearTimeout($li.data("navClose"));
      $li.removeClass("is-dismissed");
      // Moving to a sibling menu closes the previous one at once, so only one
      // panel is ever visible.
      $li.siblings(".is-open").each(function () {
        var $sib = $(this);
        clearTimeout($sib.data("navClose"));
        navClose($sib);
      });
      $li.addClass("is-open");
      $li.children("a").first().attr("aria-expanded", "true");
    }

    function navClose($li) {
      $li.removeClass("is-open");
      $li.children("a").first().attr("aria-expanded", "false");
    }

    var suppressAutoOpen = false;

    $nav
      .on("mouseenter", ".dropdown, .dropdown-submenu", function () {
        if (navWide.matches) navOpen($(this));
      })
      .on("mouseleave", ".dropdown, .dropdown-submenu", function () {
        if (!navWide.matches) return;
        var $li = $(this);
        clearTimeout($li.data("navClose"));
        $li.data(
          "navClose",
          setTimeout(function () {
            if (!$.contains($li[0], document.activeElement)) navClose($li);
          }, 150)
        );
      })
      .on("focusin", ".dropdown, .dropdown-submenu", function () {
        if (suppressAutoOpen) return;
        if (navWide.matches) navOpen($(this));
      })
      .on("focusout", ".dropdown, .dropdown-submenu", function () {
        var li = this;
        setTimeout(function () {
          if (!li.contains(document.activeElement)) {
            $(li).removeClass("is-dismissed");
            navClose($(li));
          }
        }, 0);
      });

    // Touch and mobile: tap a toggle to open its list. On wide touch screens
    // the first tap opens the menu and the second tap follows the link.
    $nav.on("click", ".dropdown > a, .dropdown-submenu > a", function (e) {
      var $li = $(this).parent();
      if (!navWide.matches) {
        if (!$li.children(".dropdown-menu").length) return;
        e.preventDefault();
        var willOpen = !$li.hasClass("is-open");
        $li.siblings(".is-open").each(function () {
          navClose($(this));
        });
        if (willOpen) {
          navOpen($li);
        } else {
          navClose($li);
        }
        return;
      }
      if (finePointer.matches) return;
      if (!$li.hasClass("is-open")) {
        e.preventDefault();
        $nav.find(".is-open").each(function () {
          navClose($(this));
        });
        navOpen($li);
      }
    });

    // Capture phase: other template handlers may stop the key event before it
    // bubbles to document, so listen early.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var $open = $nav.find(".is-open");
      if (!$open.length) return;
      var $first = $open.first();
      $open.each(function () {
        var $li = $(this);
        navClose($li);
        // focus-within would otherwise keep the panel visible while the
        // toggle link holds focus, so mark it dismissed until re-opened.
        $li.addClass("is-dismissed");
      });
      suppressAutoOpen = true;
      $first.children("a").first().trigger("focus");
      setTimeout(function () {
        suppressAutoOpen = false;
      }, 0);
    }, true);

    $(document).on("click", function (e) {
      if (!navWide.matches) return;
      if (!$(e.target).closest(".mv-nav-wrap .nav-item").length) {
        $nav.find(".is-open").each(function () {
          navClose($(this));
        });
      }
    });

    navWide.addEventListener("change", function () {
      // Close every panel and reset ARIA whenever the breakpoint changes, so a
      // menu opened by tap does not stay open after resizing to desktop.
      $nav.find(".is-open").each(function () {
        navClose($(this));
      });
    });

    if ($(".submenu").length) {
      $(".submenu > .dropdown-toggle").on("click", function () {
        var location = $(this).attr("href");
        window.location.href = location;
        return false;
      });
    }

    //initialize smmothscroll
    if ($("header").length) {
      $("header").smoothScroll();
    }

    if ($("#banner_animation").length > 0) {
      $("#banner_animation").parallax({
        scalarX: 10.0,
        scalarY: 7.0,
      });
    }
    if ($("#banner_animation2").length > 0) {
      $("#banner_animation2").parallax({
        scalarX: 10.0,
        scalarY: 0.0,
      });
    }
    if ($("#card_area_animation").length > 0) {
      $("#card_area_animation").parallax({
        scalarX: 10.0,
        scalarY: 0.0,
      });
    }
    if ($("#MouseMoveAnimation").length > 0) {
      $("#MouseMoveAnimation").parallax({
        scalarX: 5.0,
        scalarY: 10.0,
      });
    }

    if ($("#readOnlyClose").length) {
      $("#readOnlyClose").on("click", function () {
        $("#locationSelect").val("");
        $("#locationSelect").focus();
      });
    }

    // === Back to Top Button
    var back_top_btn = $("#back-to-top");

    $(window).scroll(function () {
      if ($(window).scrollTop() > 300) {
        back_top_btn.addClass("show");
      } else {
        back_top_btn.removeClass("show");
      }
    });

    back_top_btn.on("click", function (e) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: 0 }, "300");
    });

    //initialize wow js
    new WOW({}).init();

    //initialize counterUp
    if ($(".counter span").length) {
      $(".counter span").counterUp();
    }
    if ($(".stat-counter").length) {
      $(".stat-counter").counterUp();
    }

    //initialize niceselect
    if ($("#select-lang").length) {
      $("#select-lang").niceSelect();
    }
    if ($("#select-loan-type").length) {
      $("#select-loan-type").niceSelect();
    }
    if ($("#loandetails01").length) {
      $("#loandetails01").niceSelect();
    }
    if ($("#loandetails02").length) {
      $("#loandetails02").niceSelect();
    }
    if ($("#dob-d").length) {
      $("#dob-d").niceSelect();
    }
    if ($("#dob-m").length) {
      $("#dob-m").niceSelect();
    }
    if ($("#dob-y").length) {
      $("#dob-y").niceSelect();
    }
    if ($("#sort-select").length) {
      $("#sort-select").niceSelect();
    }

    // Dashboard pages Nice Select (transactions, accounts, settings)
    if ($(".filter-select").length) {
      $(".filter-select").niceSelect();
    }
    if ($(".account-select").length) {
      $(".account-select").niceSelect();
    }
    if ($(".country-select").length) {
      $(".country-select").niceSelect();
    }

    //ediatable location select
    if ($("#locationSelect").length) {
      $("#locationSelect").editableSelect();
    }

    //initialize fencybox
    if ($("[data-fancybox]").length) {
      $("[data-fancybox]").fancybox({
        animationEffect: "zoom-in-out",
      });
    }

    //initialize slick slider
    if ($(".testimonial-slider").length) {
      $(".testimonial-slider").slick({
        dots: false,
        arrows: true,
        prevArrow:
          '<button type="button" class="slick-prev"><i class="arrow_carrot-left"></i></button>',
        nextArrow:
          '<button type="button" class="slick-next"><i class="arrow_carrot-right"></i></button>',
        slidesToShow: 1,
        centerMode: true,
        autoplay: true,
        infinite: true,
        autoplaySpeed: 7000,
        slidesToScroll: 1,
        variableWidth: true,
        responsive: [
          {
            breakpoint: 576,
            settings: {
              centerMode: false,
              variableWidth: false,
            },
          },
        ],
      });
    }

    if ($(".testimonial-slider-2").length) {
      $(".testimonial-slider-2").slick({
        dots: false,
        arrows: true,
        prevArrow:
          '<button type="button" class="slick-prev"><i class="arrow_left"></i></button>',
        nextArrow:
          '<button type="button" class="slick-next"><i class="arrow_right"></i></button>',
        slidesToShow: 3,
        centerMode: false,
        autoplay: false,
        infinite: true,
        autoplaySpeed: 7000,
        slidesToScroll: 1,
        asNavFor: ".testimonial-slider-3",
        responsive: [
          {
            breakpoint: 992,
            settings: {
              slidesToShow: 2,
            },
          },
          {
            breakpoint: 768,
            settings: {
              slidesToShow: 2,
            },
          },
        ],
      });
    }

    if ($(".testimonial-slider-3").length) {
      $(".testimonial-slider-3").slick({
        dots: false,
        asNavFor: ".testimonial-slider-2",
        arrows: false,
        slidesToShow: 1,
        centerMode: false,
        autoplay: false,
        infinite: true,
        slidesToScroll: 1,
        fade: true,
      });
    }
    if ($(".feature-slider").length) {
      $(".feature-slider").slick({
        dots: true,
        arrows: false,
        slidesToShow: 3,
        autoplay: true,
        infinite: true,
        autoplaySpeed: 5000,
        slidesToScroll: 3,
        responsive: [
          {
            breakpoint: 992,
            settings: {
              slidesToShow: 1,
              slidesToScroll: 1,
            },
          },
        ],
      });
    }
    if ($(".statistics-slider").length) {
      $(".statistics-slider").slick({
        dots: true,
        arrows: false,
        slidesToShow: 1,
        autoplay: true,
        infinite: true,
        autoplaySpeed: 3000,
        slidesToScroll: 1,
      });
    }
    if ($(".client-slider").length) {
      $(".client-slider").slick({
        dots: true,
        arrows: false,
        centerMode: false,
        slidesToShow: 3,
        autoplay: true,
        infinite: true,
        autoplaySpeed: 5000,
        slidesToScroll: 3,
        responsive: [
          {
            breakpoint: 1200,
            settings: {
              slidesToShow: 2,
              slidesToScroll: 2,
            },
          },
          {
            breakpoint: 768,
            settings: {
              slidesToShow: 1,
              slidesToScroll: 1,
            },
          },
        ],
      });
    }
    /* new version */
    if ($(".client-slider-2").length) {
      $(".client-slider-2").slick({
        dots: true,
        arrows: true,
        prevArrow:
          '<button type="button" class="slick-prev"><i class="arrow_left"></i></button>',
        nextArrow:
          '<button type="button" class="slick-next"><i class="arrow_right"></i></button>',
        centerMode: false,
        slidesToShow: 3,
        autoplay: true,
        infinite: true,
        autoplaySpeed: 5000,
        slidesToScroll: 3,
        responsive: [
          {
            breakpoint: 1200,
            settings: {
              slidesToShow: 2,
              slidesToScroll: 2,
            },
          },
          {
            breakpoint: 768,
            settings: {
              slidesToShow: 1,
              slidesToScroll: 1,
            },
          },
        ],
      });
    }
    if ($(".loan-slider").length) {
      $(".loan-slider").slick({
        dots: true,
        arrows: true,
        prevArrow:
          '<button type="button" class="slick-prev"><i class="arrow_left"></i></button>',
        nextArrow:
          '<button type="button" class="slick-next"><i class="arrow_right"></i></button>',
        centerMode: false,
        slidesToShow: 3,
        autoplay: true,
        infinite: true,
        autoplaySpeed: 5000,
        slidesToScroll: 3,
        responsive: [
          {
            breakpoint: 1200,
            settings: {
              slidesToShow: 2,
              slidesToScroll: 2,
            },
          },
          {
            breakpoint: 768,
            settings: {
              slidesToShow: 1,
              slidesToScroll: 1,
            },
          },
        ],
      });
    }
    if ($(".news-slider").length) {
      $(".news-slider").slick({
        dots: true,
        arrows: false,
        centerMode: false,
        slidesToShow: 3,
        autoplay: false,
        infinite: true,
        autoplaySpeed: 7500,
        slidesToScroll: 3,
        responsive: [
          {
            breakpoint: 992,
            settings: {
              slidesToShow: 2,
              slidesToScroll: 2,
            },
          },
          {
            breakpoint: 768,
            settings: {
              slidesToShow: 1,
              slidesToScroll: 1,
            },
          },
        ],
      });
    }

    //initilalize Telephone Input Country
    if ($("#inputPhoneNumber").length) {
      $("#inputPhoneNumber").intlTelInput({
        separateDialCode: true,
        utilsScript: "js/utils.js",
      });
    }

    //initilalize DropeZone
    if ($("#dropzone").length) {
      $("#dropzone").dropzone({
        paramName: "file",
        url: "upload-target",
      });
    }

    // EMI calculator moved to js/microvest.js (Microvest config).


    /*------------ Added Dark Mode ------------*/
    function createCookie(name, value, days) {
      var expires = "";
      if (days) {
        var date = new Date();
        date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
        expires = "; expires=" + date.toUTCString();
      }
      document.cookie = name + "=" + value + expires + "; path=/";
    }

    function readCookie(name) {
      var nameEQ = name + "=";
      var ca = document.cookie.split(";");
      for (var i = 0; i < ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) == " ") c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
      }
      return null;
    }

    var prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    var selectedNightTheme = readCookie("body_dark");

    if (
      selectedNightTheme == "true" ||
      (selectedNightTheme === null && prefersDark)
    ) {
      applyNight();
      $(".dark_mode_switcher").prop("checked", true);
    } else {
      applyDay();
      $(".dark_mode_switcher").prop("checked", false);
    }

    function applyNight() {
      if ($(".js-darkmode-btn .ball").length) {
        $(".js-darkmode-btn .ball").css("left", "26px");
      }
      $("body").addClass("body_dark");
    }

    function applyDay() {
      if ($(".js-darkmode-btn .ball").length) {
        $(".js-darkmode-btn .ball").css("left", "3px");
      }
      $("body").removeClass("body_dark");
    }

    $(".dark_mode_switcher").change(function () {
      if ($(this).is(":checked")) {
        applyNight();

        createCookie("body_dark", true, 999);
      } else {
        applyDay();
        createCookie("body_dark", false, 999);
      }
    });
    // End of Dark Mode
  });

  /*--------------- Start price js--------*/
  if ($(".pricing_tab_btn .toggle").length) {
    $(".pricing_tab_btn .toggle").on("click", function () {
      $(this).toggleClass("clicked");
      $(".pricing_inner").toggleClass("active");
      $(".pricing_tab_btn").toggleClass("active");
    });
  }

  if ($(".map_list").length) {
    setInterval(function () {
      var active = $(".map_list li.active");
      active.removeClass("active");
      if (active.next("li").length == 0) {
        active.parent(".map_list").find("li:first-child").addClass("active");
      } else {
        active.next("li").addClass("active");
      }
    }, 3000);
  }
})(jQuery);
