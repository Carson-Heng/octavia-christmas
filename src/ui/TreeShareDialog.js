import {
  MAX_SHARE_PHOTOS, createTreeShare, requestTreeShare, treeShareIdentity, treeShareUrl,
} from '../storage/TreeShare.js';
import { renderTreeSharePoster } from './TreeSharePoster.js';

const SHARER_NAME_KEY = 'galaxy_tree_sharer_name';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function createUploadNoticeCard() {
  const card = element('div', '', 'tree-share-uploading-card');
  const head = element('div', '', 'tree-share-uploading-head');
  const spinner = element('span', '', 'tree-share-spinner');
  spinner.setAttribute('aria-hidden', 'true');
  const progress = element('span', 'Preparing upload…', 'tree-share-uploading-progress');
  head.append(spinner, progress);

  const notice = element('section', '', 'tree-share-notice');
  notice.append(
    element('strong', 'Open-source and copyright notice', 'tree-share-notice-title'),
    element('p', 'Thank you for trying this open-source project! If you enjoy it, please give it a star ⭐.'),
  );

  const tutorial = element('p');
  tutorial.append(
    'For demos and tutorials, follow my social channel: ',
    element('strong', 'Vvxxx1223', 'tree-share-notice-accent'),
    '. Tutorials are available there.',
  );

  const copyright = element('p');
  copyright.append(
    element('strong', 'Original work: ', 'tree-share-notice-accent'),
    'The code, visual design and interactions are original work. If you adapt, repost, feature or reuse this project, clearly credit the original source and creator (this GitHub repository and social handle Vvxxx1223). Do not remove attribution, resell or use commercially without permission.',
  );

  notice.append(tutorial, copyright);
  card.append(head, notice);
  return { card, progress };
}

function button(text, onClick, className = 'tool-btn') {
  const node = element('button', text, className);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function loadSharerName() {
  try {
    return localStorage.getItem(SHARER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

function saveSharerName(name) {
  try {
    if (name) localStorage.setItem(SHARER_NAME_KEY, name);
    else localStorage.removeItem(SHARER_NAME_KEY);
  } catch {
    // 忽略本地存储异常
  }
}

export function isMobileDevice(win = globalThis.window, nav = globalThis.navigator) {
  const ua = nav?.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile|MicroMessenger/i.test(ua)) return true;
  return Boolean(win?.matchMedia?.('(pointer: coarse)')?.matches);
}

function canvasToBlob(canvas, type, quality) {
  if (!canvas?.toBlob) return Promise.resolve(null);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob || null), type, quality);
  });
}

export function canShareImageFile(file, nav = globalThis.navigator) {
  if (!file || typeof nav?.share !== 'function') return false;
  if (typeof nav.canShare !== 'function') return true;
  try {
    return Boolean(nav.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

export function savePosterImage({
  blob,
  file,
  filename,
  mobile = isMobileDevice(),
  nav = globalThis.navigator,
  doc = globalThis.document,
  urlApi = globalThis.URL,
}) {
  if (mobile) {
    if (canShareImageFile(file, nav)) {
      const sharePromise = nav.share({ files: [file] });
      return Promise.resolve(sharePromise).then(
        () => ({ outcome: 'shared', message: 'Save dialog opened. Check your photo library.' }),
        (err) =>
          err?.name === 'AbortError'
            ? { outcome: 'cancelled', message: 'Save cancelled. You can also long-press the poster and choose “Save Image”.' }
            : { outcome: 'long-press', message: 'This browser does not support one-tap saving. Long-press the poster and choose “Save Image”.' }
      );
    }
    return Promise.resolve({
      outcome: 'long-press',
      message: 'Long-press the poster above and choose “Save Image”.',
    });
  }

  if (!blob) {
    return Promise.resolve({ outcome: 'error', message: 'Poster export failed. Right-click the poster to save it.' });
  }
  const href = urlApi.createObjectURL(blob);
  const a = doc.createElement('a');
  a.href = href;
  a.download = filename;
  doc.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => urlApi.revokeObjectURL(href), 15000);
  return Promise.resolve({ outcome: 'downloaded', message: 'Poster download started.' });
}

export class TreeShareDialog {
  constructor(getTree) {
    this.getTree = getTree;
    this.dialog = document.getElementById('tree-share-dialog');
    this.title = document.getElementById('tree-share-title');
    this.content = document.getElementById('tree-share-content');
    this.status = document.getElementById('tree-share-status');
    this.closeButton = document.getElementById('tree-share-close');
    this.dialog.addEventListener('cancel', (event) => {
      if (this.closeButton.disabled) event.preventDefault();
    });
    document.getElementById('btn-tree-share').addEventListener('click', () => this.selectPhotos());
    document.getElementById('btn-tree-share-manage').addEventListener('click', () => {
      this.open('Manage shares');
      this.manage();
    });
  }

  open(title) {
    this.title.textContent = title;
    this.content.replaceChildren();
    this.status.textContent = '';
    if (!this.dialog.open) this.dialog.showModal();
  }

  selectPhotos() {
    this.open('Share Christmas tree');
    const tree = this.getTree();
    const note = element('p', 'The current theme, greeting and selected photos (optional) will be included in the share poster. Anyone with the link or QR code can view it.', 'photo-modal-tip');
    const sharerField = element('label', '', 'blessing-field');
    sharerField.append(element('span', 'Sender credit (optional; printed on the poster)'));
    const sharerInput = element('input', '', 'blessing-input');
    sharerInput.type = 'text';
    sharerInput.maxLength = 24;
    sharerInput.placeholder = 'e.g. Your name';
    sharerInput.value = loadSharerName();
    sharerField.append(sharerInput);

    const grid = element('div', '', 'photo-grid tree-share-selection');
    const choices = tree.photos.map((src, index) => {
      const card = element('label', '', 'photo-thumb-card');
      const checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.setAttribute('aria-label', 'Select photo ' + (index + 1) + '');
      checkbox.checked = index < MAX_SHARE_PHOTOS;
      const img = element('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      card.append(img, checkbox);
      grid.append(card);
      return checkbox;
    });
    const form = element('div', '', 'tree-share-form');
    const actions = element('div', '', 'photo-modal-actions');
    const submit = button('Upload and create share poster', async () => {
      const photos = tree.photos.filter((_, index) => choices[index].checked);
      const sharerName = sharerInput.value.trim();
      saveSharerName(sharerName);
      submit.disabled = this.closeButton.disabled = sharerInput.disabled = true;
      choices.forEach((choice) => { choice.disabled = true; });
      const { card, progress } = createUploadNoticeCard();
      form.classList.add('hidden');
      this.content.append(card);
      this.status.textContent = '';
      try {
        const treeCanvas = tree.captureTree?.();
        const id = await createTreeShare({ ...tree, photos }, {
          onProgress: (message) => { progress.textContent = message; },
        });
        await this.showLink(id, {
          greeting: tree.greeting,
          blessing: tree.blessing,
          sharerName,
          themeId: tree.themeId,
          photoCount: photos.length,
          treeCanvas,
        });
      } catch (error) {
        card.remove();
        form.classList.remove('hidden');
        this.status.textContent = error.message;
      } finally {
        this.closeButton.disabled = sharerInput.disabled = false;
        choices.forEach((choice) => { choice.disabled = false; });
        submit.disabled = false;
      }
    }, 'tool-btn active');
    const update = () => {
      const count = choices.filter((choice) => choice.checked).length;
      if (!tree.photos.length) {
        this.status.textContent = 'No photos uploaded · Share the tree and greeting as is';
      } else if (!count) {
        this.status.textContent = 'No photos selected · Only the tree and greeting will be shared';
      } else {
        this.status.textContent = 'Selected ' + count + ' photos · Maximum per share: ' + MAX_SHARE_PHOTOS + ' photos';
      }
      submit.textContent = count > 0 ? 'Upload and create share poster' : 'Create share poster';
      submit.disabled = count > MAX_SHARE_PHOTOS;
    };
    grid.addEventListener('change', update);
    actions.append(submit);
    if (tree.photos.length) {
      form.append(note, sharerField, grid, actions);
    } else {
      form.append(note, sharerField, actions);
    }
    this.content.append(form);
    update();
  }

  async showLink(shareId, meta = {}) {
    this.open('Christmas tree share poster');
    const url = treeShareUrl(shareId);
    const note = element('p', 'Save the poster and share it with friends so they can scan the QR code to view your tree and photos.', 'photo-modal-tip');
    const field = element('input', '', 'blessing-input tree-share-link');
    field.readOnly = true;
    field.value = url;
    field.setAttribute('aria-label', 'Share link');
    field.addEventListener('focus', () => field.select());
    const actions = element('div', '', 'photo-modal-actions');
    const open = element('a', 'Open share', 'tool-btn');
    open.href = url;
    open.target = '_blank';
    open.rel = 'noopener';
    actions.append(button('Copy link', async () => {
      try {
        await navigator.clipboard.writeText(url);
        this.status.textContent = 'Link copied';
      } catch {
        field.focus();
        this.status.textContent = 'Please copy the selected link manually';
      }
    }), open);
    this.content.append(note, field, actions);
    this.status.textContent = 'Creating share poster…';
    try {
      const tree = this.getTree();
      const canvas = await renderTreeSharePoster({
        treeCanvas: meta.treeCanvas ?? tree.captureTree?.(),
        greeting: meta.greeting ?? tree.greeting,
        blessing: meta.blessing ?? tree.blessing,
        sharerName: meta.sharerName ?? loadSharerName(),
        themeId: meta.themeId ?? tree.themeId,
        photoCount: meta.photoCount ?? tree.photos.length,
        shareUrl: url,
      });
      const mobile = isMobileDevice();
      const mimeType = mobile ? 'image/jpeg' : 'image/png';
      const quality = mobile ? 0.95 : undefined;
      const filename = mobile ? 'Octavia-Christmas-Tree-Poster.jpg' : 'Octavia-Christmas-Tree-Poster.png';

      const image = element('img', '', 'tree-share-poster');
      image.src = canvas.toDataURL(mimeType, quality);
      image.alt = 'Octavia Christmas tree share poster';

      const posterBlob = await canvasToBlob(canvas, mimeType, quality);
      const posterFile =
        posterBlob && typeof File !== 'undefined'
          ? new File([posterBlob], filename, { type: mimeType })
          : null;
      const mobileCanShare = mobile && canShareImageFile(posterFile);
      const saveLabel = !mobile ? 'Save poster' : mobileCanShare ? 'Save to photos' : 'Long-press to save';

      const saveBtn = button(saveLabel, async () => {
        const result = await savePosterImage({
          blob: posterBlob,
          file: posterFile,
          filename,
          mobile,
        });
        this.status.textContent = result.message;
        if (result.outcome === 'long-press') {
          image.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
        }
      }, 'tool-btn active');

      note.after(image);
      actions.prepend(saveBtn);
      if (mobile) {
        note.textContent = mobileCanShare
          ? 'Click “Save to Photos” and choose “Save Image”, or long-press the poster to save it.'
          : 'Long-press the poster above and choose “Save Image”.';
        this.status.textContent = mobileCanShare
          ? 'Your poster is ready. Click “Save to Photos” or long-press the image to save it.'
          : 'Your poster is ready. Long-press the image above to save it.';
      } else {
        this.status.textContent = 'Your share poster is ready. Save it and send it to friends.';
      }
    } catch {
      this.status.textContent = 'Poster creation failed. You can still copy the link below.';
    }
  }

  async manage() {
    const identity = treeShareIdentity();
    if (!identity) {
      this.status.textContent = 'There are no shares to manage in this browser.';
      return;
    }
    this.status.textContent = 'Loading shared items…';
    this.closeButton.disabled = true;
    try {
      const result = await requestTreeShare({ action: 'list', ...identity });
      const list = element('div', '', 'tree-share-history');
      const actions = element('div', '', 'photo-modal-actions');
      const update = async (action, shareId) => {
        if (action === 'revoke' && !window.confirm('Revoke this share or draft? Its QR code will stop working.')) return;
        [...list.querySelectorAll('button'), ...actions.querySelectorAll('button')]
          .forEach((node) => { node.disabled = true; });
        this.closeButton.disabled = true;
        try {
          await requestTreeShare({ action, ...identity, shareId });
          await this.manage();
        } catch (error) {
          this.status.textContent = error.message;
          [...list.querySelectorAll('button'), ...actions.querySelectorAll('button')]
            .forEach((node) => { node.disabled = false; });
        } finally {
          this.closeButton.disabled = false;
        }
      };
      for (const share of result.shares) {
        const row = element('section', '', 'tree-share-history-row');
        const rowActions = element('div', '', 'photo-modal-actions');
        const published = share.kind === 'published';
        row.append(element('strong', share.greeting), element('p',
          (published ? 'Published' : 'Draft upload') + ' · ' + share.photoCount + ' photos · ' +
          new Date(share.updatedAt).toLocaleString(), 'photo-modal-tip'));
        if (published) {
          rowActions.append(button('View poster', () => this.showLink(share.shareId, {
            greeting: share.greeting,
            themeId: share.themeId,
            photoCount: share.photoCount,
          })));
        }
        rowActions.append(button(published ? 'Revoke share' : 'Delete draft',
          () => update('revoke', share.shareId)));
        row.append(rowActions);
        list.append(row);
      }
      if (result.cleanupPending) {
        actions.append(button('Retry cleanup', () => update('retry-cleanup')));
      }
      this.content.replaceChildren(list, actions);
      this.status.textContent = result.shares.length ? '' : 'There are no shares to manage in this browser.';
    } catch (error) {
      this.status.textContent = error.message;
    } finally {
      this.closeButton.disabled = false;
    }
  }
}
