(function ($) {
  "use strict";

  /*============= preloader js css =============*/
  var cites = [];
  cites[0] = "Motorbike finance for riders and small businesses in Tanzania";
  cites[1] = "Choose a TVS, Haojue or Boxer. We explain the cost before you sign.";
  cites[2] = "Trust, transparency and excellence in every loan";
  cites[3] = "Own your motorbike. Start earning.";
  var cite = cites[Math.floor(Math.random() * cites.length)];
  $("#preloader p").text(cite);
  $("#preloader").addClass("loading");

  $(window).on("load", function () {
    setTimeout(function () {
      $("#preloader").fadeOut(500, function () {
        $("#preloader").removeClass("loading");
      });
    }, 500);
  });
})(jQuery);
