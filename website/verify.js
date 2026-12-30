(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const quick = byId('get-apk');
  const info = byId('download-status');
  const picker = byId('local-file');
  const report = byId('local-result');
  const compact = quick.dataset;
  const full = byId('offline-apk').dataset;
  const releases = [
    {size: Number(compact.bytes), hash: compact.hash, label: 'Agent Zero 1.12 for ARM64'},
    {size: Number(full.bytes), hash: full.hash, label: 'Agent Zero 1.12 with the offline model'},
    {size: 23574178, hash: '7762563cb20260f73f210b438e5be4740a7f2c7f32ce5ff4e55d20dc57e5fda8', label: 'Agent Zero 1.11 for ARM64'},
    {size: 159639380, hash: '0353bc581099e9d205612b7f5ad98c6ebb103300bc1480eef16503ebe2bc1d1a', label: 'Agent Zero 1.11 with the offline model'},
    {size: 23564426, hash: '5185d8d6bf8c1165175241437e9b3953cd97ab1b230a1675e66e06ffc0b83e66', label: 'Agent Zero 1.10 for ARM64'},
    {size: 159626860, hash: '71eb1f486e1fe63db86986eef8e23dab4c00c89efd8f5c9919c3ba3823f66bc7', label: 'Agent Zero 1.10 with the offline model'},
    {size: 23562318, hash: 'bf8c356e997c0980a5ba57eb76713fde860313878e32c046fff449090a05cc84', label: 'Agent Zero 1.9 for ARM64'},
    {size: 159624752, hash: 'ece5e991e3baf1d4052876601215be4bae5cf3f4b643c6e79c5fd090fab526cd', label: 'Agent Zero 1.9 with the offline model'},
    {size: 23552164, hash: '19cc530c8e05b4bcbc44c88d4f7e0a77ec1c912b10e05cc933e46033cbf20ae5', label: 'Agent Zero 1.8 for ARM64'},
    {size: 159614594, hash: 'd2cfcd1f09c5f526f0b691c28fc6bd9604dac768c47a892fd551841ba790ffbf', label: 'Agent Zero 1.8 with the offline model'},
    {size: 23548712, hash: '76554d70fd5a985622b4745b43c9f06865a1da095087eaaa611fb020f670de3c', label: 'Agent Zero 1.7 for ARM64'},
    {size: 159611142, hash: '7741016eb7a2370e74ef21ec4c88360dc22c4349f601b3e6780d69cf8b3da079', label: 'Agent Zero 1.7 with the offline model'},
    {size: 203299374, hash: '5b0dbb1b0060b38305ae7ebf310841915fef60274dcb082a805ed569a397ef1b', label: 'Agent Zero 1.6'}
  ];
  if (!window.crypto || !window.crypto.subtle || !window.fetch || !window.Blob || !Blob.prototype.arrayBuffer) {
    report.textContent = 'Use a current browser for local file checks. The SHA-256 values are listed below.';
    picker.disabled = true;
    return;
  }
  const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  const tools = byId('transfer');
  const progress = byId('download-progress');
  const stop = byId('cancel-download');
  let downloading = false;
  let releaseLink = null;
  const mb = size => (size / 1000000).toFixed(1) + ' MB';

  async function readApk(signal) {
    const expected = Number(compact.bytes);
    const response = await fetch('/' + compact.parts, {cache: 'no-store', credentials: 'omit', signal});
    if (!response.ok) throw new Error('Download failed');
    if (!response.body || !response.body.getReader) return response.blob();
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    let reported = 0;
    progress.max = expected;
    progress.value = 0;
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      received += next.value.byteLength;
      if (received > expected) {
        await reader.cancel();
        throw new Error('Wrong length');
      }
      chunks.push(next.value);
      progress.value = received;
      // Keep screen reader announcements useful on both fast and slow networks.
      if (received - reported >= 4000000) {
        info.textContent = 'Downloaded ' + mb(received) + ' of ' + mb(expected) + '…';
        reported = received;
      }
    }
    return new Blob(chunks, {type: 'application/vnd.android.package-archive'});
  }

  quick.addEventListener('click', async e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.AbortController) return;
    e.preventDefault();
    if (downloading) return;
    downloading = true;
    if (releaseLink) releaseLink();
    const cancel = new AbortController();
    let stopped = false;
    const timeout = setTimeout(() => cancel.abort(), 180000);
    stop.onclick = () => {
      stopped = true;
      cancel.abort();
    };
    progress.removeAttribute('value');
    tools.hidden = false;
    quick.setAttribute('aria-busy', 'true');
    info.dataset.state = '';
    info.textContent = 'Downloading the signed APK…';
    try {
      const file = await readApk(cancel.signal);
      info.textContent = 'Checking the complete file…';
      if (file.size !== Number(compact.bytes) || await digest(await file.arrayBuffer()) !== compact.hash) throw new Error('Wrong checksum');
      if (cancel.signal.aborted) throw new Error('Cancelled');
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Agent-Zero-Android-1.12-arm64.apk';
      link.textContent = 'Save the verified APK';
      info.dataset.state = 'ok';
      info.textContent = 'Verified Agent Zero 1.12 for ARM64 (' + mb(file.size) + '). If the download did not start, ';
      info.append(link, '.');
      const expired = setTimeout(() => {
        releaseLink();
        info.textContent = 'If needed, select Download APK to verify a fresh copy.';
        info.dataset.state = '';
      }, 180000);
      releaseLink = () => {
        clearTimeout(expired);
        URL.revokeObjectURL(url);
        link.remove();
        releaseLink = null;
      };
      link.click();
    } catch (_) {
      if (stopped) {
        info.textContent = 'Download cancelled. No APK was saved.';
        return;
      }
      info.dataset.state = 'error';
      info.replaceChildren(cancel.signal.aborted ? 'The download timed out. ' : 'Could not verify this download. ');
      const fallback = document.createElement('a');
      fallback.href = quick.href;
      fallback.textContent = 'GitHub mirror';
      info.append('No APK was saved. Try again or use the ', fallback, ' and check your saved file below.');
    } finally {
      clearTimeout(timeout);
      downloading = false;
      quick.removeAttribute('aria-busy');
      if (document.activeElement === stop) quick.focus({preventScroll: true});
      stop.onclick = null;
      tools.hidden = true;
    }
  });
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    if (!file) return;
    picker.disabled = true;
    report.dataset.state = '';
    try {
      const candidates = releases.filter(entry => entry.size === file.size);
      if (!candidates.length) {
        report.dataset.state = 'error';
        report.textContent = 'Unexpected file size. Choose a complete APK from versions 1.6 through 1.12. Download it again if the file is incomplete.';
        return;
      }
      report.textContent = 'Checking ' + file.name + ' on this device…';
      const hash = await digest(await file.arrayBuffer());
      const ref = candidates.find(entry => entry.hash === hash);
      report.dataset.state = ref ? 'ok' : 'error';
      const current = ref === releases[0] || ref === releases[1];
      report.textContent = ref ? 'Verified. This file matches ' + ref.label + ' (' + mb(file.size) + ').' +
        (current ? '' : ' This is an older release. Download 1.12 above for the current version.') :
        'This file differs from the signed release. Do not install it. Keep the app already on your phone and download a fresh copy.';
    } catch (_) {
      report.dataset.state = 'error';
      report.textContent = 'This browser could not check the file. Try the smaller download or compare the SHA-256 value manually.';
    } finally {
      picker.value = '';
      picker.disabled = false;
    }
  });
})();
