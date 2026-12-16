/* ==========================================================================
   Campaign settings: the one file to edit.

   Change a value, save, reload the page. Nothing else needs touching.
   The page is written so that every empty value still reads as finished:
   a blank field hides its line instead of leaving a gap.
   ========================================================================== */

window.CAMPAIGN = {
  /* Paste the school’s exact Humane Hero team URL from the Ontario SPCA site. */
  donateUrl: "https://secure.ontariospca.ca/site/TR/DIY/General?pg=team&fr_id=2910&team_id=25191&cap_id=personal",

  /* Our goal, in dollars. */
  goal: 1000,

  /* Leave raised as null until there is a confirmed total.
     Example: raised: 430, raisedAsOf: "December 10, 2026", */
  raised: null,
  raisedAsOf: ""
};
