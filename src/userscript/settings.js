// Userscript settings, kept in the userscript manager's storage: the generator URL, and which sites
// are the user's Immich. The script matches every site, because @match can't be changed after install
// without an update overwriting it. It stays idle on sites the user hasn't approved.
let afterGeneratorUrlChange = null; // set once the button has started

function getGeneratorUrl() {
  return Promise.resolve(GM_getValue('generatorUrl', DEFAULT_GENERATOR_URL));
}

GM_registerMenuCommand('Set sphere generator URL…', () => {
  const typed = prompt(
    `Paper sphere generator URL (leave blank for ${DEFAULT_GENERATOR_URL})`,
    GM_getValue('generatorUrl', DEFAULT_GENERATOR_URL),
  );
  if (typed === null) return;
  const url = normalizeGeneratorUrl(typed);
  if (!url) {
    alert('That isn’t an http(s) address. The generator URL was not changed.');
    return;
  }
  GM_setValue('generatorUrl', url);
  afterGeneratorUrlChange?.();
});

const siteChoices = () => ({ hosts: GM_getValue('immichHosts', []), declined: GM_getValue('immichDeclined', []) });

/** Records this site as the user's Immich (on) or not (off). */
function chooseSite(on) {
  const origin = location.origin;
  const { hosts, declined } = siteChoices();
  GM_setValue('immichHosts', on ? [...new Set([...hosts, origin])] : hosts.filter((h) => h !== origin));
  GM_setValue('immichDeclined', on ? declined.filter((h) => h !== origin) : [...new Set([...declined, origin])]);
}

/** Runs start() on an approved Immich; on an Immich not asked about yet, asks first. */
function startOnApprovedSite(start) {
  const origin = location.origin;
  const choice = siteChoice(origin, siteChoices());
  if (choice === 'on') {
    GM_registerMenuCommand('Stop using the paper sphere button on this site', () => {
      chooseSite(false);
      location.reload();
    });
    start();
    return;
  }
  GM_registerMenuCommand('Use the paper sphere button on this site', () => {
    chooseSite(true);
    location.reload();
  });
  if (choice === 'off') return;

  // Immich sets its title once the app has loaded, so look again for a few seconds.
  let asked = false;
  const ask = () => {
    if (asked || !isImmichTitle(document.title)) return;
    asked = true;
    showDialog({
      title: 'Use the paper sphere button here?',
      lines: [
        `This looks like an Immich server: ${origin}.`,
        'Add a “Make paper sphere” button to its panoramas? You can change this later from the userscript manager’s menu.',
      ],
      actions: [
        { label: 'Use it here', primary: true, run: () => { chooseSite(true); start(); } },
        { label: 'Not on this site', run: () => chooseSite(false) },
      ],
    });
  };
  ask();
  for (const ms of [1000, 3000, 6000]) setTimeout(ask, ms);
}
