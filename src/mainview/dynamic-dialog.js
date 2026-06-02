export default class DynamicDialog {
  constructor(options = {}) {
    this.onClose = typeof options.onClose === 'function' ? options.onClose : () => {};
    this.activeDialog = null;
    this.resolver = null;
  }

  async open(config = {}) {
    if (this.activeDialog) {
      this.close({ action: 'replaced' });
    }

    return new Promise((resolve) => {
      this.resolver = resolve;
      this.activeDialog = this.buildDialog(config);
      document.body.appendChild(this.activeDialog);
      this.activeDialog.showModal();
    });
  }

  buildDialog(config) {
    const {
      title = 'Dialog',
      text = '',
      okLabel = 'OK',
      cancelLabel = 'Cancel',
      extraLabel = '',
      formFields = [],
      width = 720,
      icon = ''
    } = config;

    const dialog = document.createElement('dialog');
    dialog.className = 'dynamic-dialog sim-dialog';
    dialog.style.width = `min(92vw, ${width}px)`;

    const form = document.createElement('form');
    form.method = 'dialog';
    form.className = 'dialog-shell-inner';

    const header = document.createElement('div');
    header.className = 'dialog-header';
    
    const iconHtml = this.getIconHtml(icon);
    if (iconHtml) {
      header.innerHTML = `
        <div class="dialog-header-layout">
          <div class="dialog-header-icon-container">${iconHtml}</div>
          <div class="dialog-header-text-container">
            <h2>${this.escapeHtml(title)}</h2>
            ${text ? `<p>${this.escapeHtml(text)}</p>` : ''}
          </div>
        </div>
      `;
    } else {
      header.innerHTML = `
        <h2>${this.escapeHtml(title)}</h2>
        ${text ? `<p>${this.escapeHtml(text)}</p>` : ''}
      `;
    }

    const body = document.createElement('div');
    body.className = 'dialog-body';

    if (config.htmlContent) {
      const htmlWrapper = document.createElement('div');
      htmlWrapper.className = 'dialog-html-container';
      htmlWrapper.style.maxHeight = '340px';
      htmlWrapper.style.overflowY = 'auto';
      htmlWrapper.style.padding = '0.75rem';
      htmlWrapper.style.border = '1.5px solid var(--border)';
      htmlWrapper.style.borderRadius = 'var(--radius-input)';
      htmlWrapper.style.background = 'var(--surface)';
      htmlWrapper.style.color = 'var(--text)';
      htmlWrapper.style.fontSize = '0.9375rem';
      htmlWrapper.style.lineHeight = '1.5';
      htmlWrapper.innerHTML = this.sanitizeHtml(config.htmlContent);
      body.appendChild(htmlWrapper);
    }

    formFields.forEach((field) => {
      body.appendChild(this.renderField(field, dialog));
    });

    const footer = document.createElement('div');
    footer.className = 'dialog-footer';

    if (extraLabel) {
      const extraBtn = document.createElement('button');
      extraBtn.type = 'button';
      extraBtn.className = 'ghost-btn';
      extraBtn.textContent = extraLabel;
      extraBtn.addEventListener('click', () => {
        this.close({
          action: 'extra',
          values: this.collectValues(dialog, formFields)
        });
      });
      footer.appendChild(extraBtn);
    }

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'secondary-btn';
    cancelBtn.textContent = cancelLabel;
    cancelBtn.addEventListener('click', () => {
      this.close({
        action: 'cancel',
        values: this.collectValues(dialog, formFields)
      });
    });
    footer.appendChild(cancelBtn);

    const okBtn = document.createElement('button');
    okBtn.type = 'submit';
    okBtn.className = 'primary-btn';
    okBtn.textContent = okLabel;
    footer.appendChild(okBtn);

    form.append(header, body, footer);
    dialog.appendChild(form);

    dialog.addEventListener('close', () => {
      if (!dialog.dataset.resolved) {
        this.close({
          action: 'dismiss',
          values: this.collectValues(dialog, formFields)
        });
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      this.close({
        action: 'ok',
        values: this.collectValues(dialog, formFields)
      });
    });

    return dialog;
  }

  renderField(field, dialogEl) {
    const wrapper = document.createElement('div');
    wrapper.className = 'dialog-field';

    const {
      type = 'entry',
      id = `field-${Math.random().toString(36).slice(2, 8)}`,
      label = 'Field',
      required = false,
      options = []
    } = field;

    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;
    wrapper.appendChild(labelEl);

    // 1. Rating component (interactive gold stars)
    if (type === 'rating') {
      const ratingContainer = document.createElement('div');
      ratingContainer.className = 'star-rating';
      
      const ratingInput = document.createElement('input');
      ratingInput.type = 'hidden';
      ratingInput.id = id;
      ratingInput.name = id;
      ratingInput.value = '5'; // default rating
      if (required) ratingInput.required = true;
      
      const stars = [];
      for (let i = 1; i <= 5; i++) {
        const star = document.createElement('button');
        star.type = 'button';
        star.className = 'star-btn is-active';
        star.textContent = '★';
        star.dataset.value = i;
        
        star.addEventListener('click', () => {
          ratingInput.value = i;
          updateStars(i);
        });
        
        star.addEventListener('mouseover', () => {
          highlightStars(i);
        });
        
        star.addEventListener('mouseout', () => {
          updateStars(ratingInput.value);
        });
        
        ratingContainer.appendChild(star);
        stars.push(star);
      }
      
      const highlightStars = (val) => {
        stars.forEach((s, idx) => {
          s.classList.toggle('is-hovered', idx < val);
        });
      };
      
      const updateStars = (val) => {
        stars.forEach((s, idx) => {
          s.classList.remove('is-hovered');
          s.classList.toggle('is-active', idx < val);
        });
        ratingInput.dispatchEvent(new Event('input', { bubbles: true }));
        ratingInput.dispatchEvent(new Event('change', { bubbles: true }));
      };
      
      wrapper.appendChild(ratingInput);
      wrapper.appendChild(ratingContainer);
      return wrapper;
    }

    // 2. Custom Color Swatch Picker component
    if (type === 'color') {
      const pickerWrapper = document.createElement('div');
      pickerWrapper.className = 'custom-color-picker';
      
      const trigger = document.createElement('div');
      trigger.className = 'color-picker-trigger';
      trigger.tabIndex = 0;
      
      const preview = document.createElement('span');
      preview.className = 'color-preview-circle';
      preview.style.backgroundColor = '#0a84ff';
      
      const hexText = document.createElement('span');
      hexText.className = 'color-hex-text';
      hexText.textContent = '#0A84FF';
      
      const chevron = document.createElement('span');
      chevron.className = 'chevron';
      chevron.textContent = '▼';
      
      trigger.append(preview, hexText, chevron);
      
      const hiddenInput = document.createElement('input');
      hiddenInput.type = 'hidden';
      hiddenInput.id = id;
      hiddenInput.name = id;
      hiddenInput.value = '#0a84ff';
      if (required) hiddenInput.required = true;
      
      const popover = document.createElement('div');
      popover.className = 'color-popover';
      popover.hidden = true;
      
      const grid = document.createElement('div');
      grid.className = 'color-swatch-grid';
      
      const curatedColors = [
        '#0a84ff', '#34c759', '#ff9500', '#ff3b30', '#af52de', '#ff2d55',
        '#5856d6', '#00c7be', '#1c1c1e', '#8e8e93', '#bf5af2', '#ffffff'
      ];
      
      const swatchBtns = [];
      curatedColors.forEach((color) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch-btn';
        btn.style.backgroundColor = color;
        btn.title = color;
        if (color === '#ffffff') btn.style.border = '1px solid var(--border)';
        
        btn.addEventListener('click', () => {
          setColor(color);
          popover.hidden = true;
          pickerWrapper.classList.remove('is-open');
        });
        
        grid.appendChild(btn);
        swatchBtns.push(btn);
      });
      
      const customRow = document.createElement('div');
      customRow.className = 'color-custom-input-row';
      
      const hexInput = document.createElement('input');
      hexInput.type = 'text';
      hexInput.className = 'color-hex-input';
      hexInput.value = '#0a84ff';
      hexInput.placeholder = '#HEX';
      hexInput.spellcheck = false;
      hexInput.setAttribute('autocorrect', 'off');
      hexInput.setAttribute('autocapitalize', 'off');
      hexInput.setAttribute('autocomplete', 'off');
      
      const nativeColorInput = document.createElement('input');
      nativeColorInput.type = 'color';
      nativeColorInput.className = 'color-native-input';
      nativeColorInput.value = '#0a84ff';
      
      customRow.append(hexInput, nativeColorInput);
      popover.append(grid, customRow);
      
      const setColor = (color) => {
        if (!color.startsWith('#')) color = '#' + color;
        if (/^#[0-9A-F]{6}$/i.test(color)) {
          hiddenInput.value = color;
          preview.style.backgroundColor = color;
          hexText.textContent = color.toUpperCase();
          hexInput.value = color.toUpperCase();
          nativeColorInput.value = color;
          
          swatchBtns.forEach((btn) => {
            btn.classList.toggle('is-selected', btn.title.toLowerCase() === color.toLowerCase());
          });
          
          hiddenInput.dispatchEvent(new Event('input', { bubbles: true }));
          hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
      };
      
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !popover.hidden;
        popover.hidden = isOpen;
        pickerWrapper.classList.toggle('is-open', !isOpen);
      });
      
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger.click();
        }
      });
      
      hexInput.addEventListener('input', () => {
        setColor(hexInput.value);
      });
      
      nativeColorInput.addEventListener('input', () => {
        setColor(nativeColorInput.value);
      });
      
      if (dialogEl) {
        dialogEl.addEventListener('click', (e) => {
          if (!pickerWrapper.contains(e.target)) {
            popover.hidden = true;
            pickerWrapper.classList.remove('is-open');
          }
        });
      }
      
      pickerWrapper.append(trigger, hiddenInput, popover);
      setColor('#0a84ff'); // init
      
      wrapper.appendChild(pickerWrapper);
      return wrapper;
    }

    // 3. Range Slider component (with live value label)
    if (type === 'slider') {
      const sliderContainer = document.createElement('div');
      sliderContainer.className = 'slider-container';
      
      const rangeInput = document.createElement('input');
      rangeInput.type = 'range';
      rangeInput.className = 'dialog-slider';
      rangeInput.id = id;
      rangeInput.name = id;
      rangeInput.min = '0';
      rangeInput.max = '100';
      rangeInput.value = '50';
      
      const valueLabel = document.createElement('span');
      valueLabel.className = 'slider-value-label';
      valueLabel.textContent = rangeInput.value;
      
      rangeInput.addEventListener('input', () => {
        valueLabel.textContent = rangeInput.value;
      });
      
      sliderContainer.append(rangeInput, valueLabel);
      wrapper.appendChild(sliderContainer);
      return wrapper;
    }

    // 4. Toggle component
    if (type === 'toggle') {
      const toggleInput = document.createElement('input');
      toggleInput.type = 'checkbox';
      toggleInput.id = id;
      toggleInput.name = id;
      toggleInput.className = 'dialog-toggle';
      wrapper.appendChild(toggleInput);
      return wrapper;
    }

    let input;

    if (type === 'multiline') {
      input = document.createElement('textarea');
      input.rows = 6;
      input.id = id;
      input.name = id;
      if (required) input.required = true;
      input.spellcheck = false;
      input.setAttribute('autocorrect', 'off');
      input.setAttribute('autocapitalize', 'off');
      input.setAttribute('autocomplete', 'off');
      wrapper.appendChild(input);
      return wrapper;
    } else if (type === 'dropdown') {
      input = document.createElement('select');
      options.forEach((option) => {
        const opt = document.createElement('option');
        opt.value = option;
        opt.textContent = option;
        input.appendChild(opt);
      });
      input.id = id;
      input.name = id;
      if (required) input.required = true;
      wrapper.appendChild(input);
      return wrapper;
    } else if (type === 'checkbox' || type === 'radio') {
      const group = document.createElement('div');
      group.className = 'dialog-options';

      options.forEach((option, index) => {
        const optionId = `${id}-${index}`;
        const item = document.createElement('label');
        item.className = 'dialog-option';

        const control = document.createElement('input');
        control.type = type;
        control.name = id;
        control.id = optionId;
        control.value = option;
        if (required && type === 'radio' && index === 0) {
          control.required = true;
        }

        const text = document.createElement('span');
        text.textContent = option;

        item.append(control, text);
        group.appendChild(item);
      });

      wrapper.appendChild(group);
      return wrapper;
    } else {
      // Normal text-like input fields with clearable wrapper
      const inputWrapper = document.createElement('div');
      inputWrapper.className = 'input-clearable-wrapper';
      
      input = document.createElement('input');
      input.type = this.mapInputType(type);
      input.id = id;
      input.name = id;
      if (required) input.required = true;
      input.spellcheck = false;
      input.setAttribute('autocorrect', 'off');
      input.setAttribute('autocapitalize', 'off');
      input.setAttribute('autocomplete', 'off');
      
      inputWrapper.appendChild(input);
      
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'input-clear-btn';
      clearBtn.innerHTML = '&times;';
      clearBtn.tabIndex = -1;
      
      const toggleClearBtn = () => {
        clearBtn.classList.toggle('is-visible', input.value.length > 0);
      };
      
      input.addEventListener('input', toggleClearBtn);
      input.addEventListener('change', toggleClearBtn);
      
      clearBtn.addEventListener('click', () => {
        input.value = '';
        toggleClearBtn();
        input.focus();
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      
      inputWrapper.appendChild(clearBtn);
      wrapper.appendChild(inputWrapper);
      
      setTimeout(toggleClearBtn, 0);
      return wrapper;
    }
  }

  mapInputType(type) {
    const supported = new Set([
      'text',
      'email',
      'password',
      'url',
      'tel',
      'number',
      'time',
      'datetime-local',
      'color',
      'range'
    ]);

    if (type === 'entry') return 'text';
    if (type === 'slider') return 'range';
    if (supported.has(type)) return type;

    return 'text';
  }

  collectValues(dialog, fields) {
    const values = {};

    fields.forEach((field) => {
      const { type = 'entry', id } = field;
      if (!id) return;

      if (type === 'checkbox') {
        values[id] = Array.from(
          dialog.querySelectorAll(`input[name="${CSS.escape(id)}"]:checked`)
        ).map((input) => input.value);
        return;
      }

      if (type === 'radio') {
        values[id] =
          dialog.querySelector(`input[name="${CSS.escape(id)}"]:checked`)?.value ?? null;
        return;
      }

      const el = dialog.querySelector(`[name="${CSS.escape(id)}"]`);
      if (!el) {
        values[id] = null;
        return;
      }

      if (type === 'toggle') {
        values[id] = el.checked;
      } else {
        values[id] = el.value;
      }
    });

    return values;
  }

  close(payload) {
    if (!this.activeDialog) return;

    const dialog = this.activeDialog;
    dialog.dataset.resolved = 'true';

    if (dialog.open) {
      dialog.close();
    }

    dialog.remove();
    this.activeDialog = null;

    const resolver = this.resolver;
    this.resolver = null;

    this.onClose(payload);
    if (resolver) resolver(payload);
  }

  escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => {
      const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      };
      return map[char];
    });
  }

  sanitizeHtml(htmlInput) {
    if (!htmlInput) return '';
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlInput, 'text/html');
    
    const allowedTags = new Set([
      'div', 'span', 'p', 'br', 'hr', 'pre', 'code', 'blockquote', 'address',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'strong', 'em', 'b', 'i', 'u', 's', 'strike', 'del', 'ins', 'mark', 'sub', 'sup', 'small', 'kbd', 'samp', 'var', 'q', 'cite', 'dfn', 'abbr', 'time',
      'ul', 'ol', 'li', 'dl', 'dt', 'dd',
      'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'colgroup', 'col',
      'a', 'img'
    ]);
    
    const allowedAttrs = {
      '*': ['class', 'id', 'style', 'title'],
      'a': ['href', 'target', 'rel'],
      'img': ['src', 'alt', 'width', 'height'],
      'td': ['colspan', 'rowspan'],
      'th': ['colspan', 'rowspan'],
      'col': ['span'],
      'colgroup': ['span']
    };

    const self = this;
    function sanitizeNode(node) {
      if (node.nodeType === 3) { // Node.TEXT_NODE
        return document.createTextNode(node.nodeValue);
      }
      
      if (node.nodeType === 1) { // Node.ELEMENT_NODE
        const tagName = node.tagName.toLowerCase();
        if (!allowedTags.has(tagName)) {
          const dangerousTags = new Set(['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'meta', 'link']);
          if (dangerousTags.has(tagName)) {
            return null;
          }
          
          const frag = document.createDocumentFragment();
          for (const child of Array.from(node.childNodes)) {
            const sanitizedChild = sanitizeNode(child);
            if (sanitizedChild) frag.appendChild(sanitizedChild);
          }
          return frag;
        }
        
        const cleanEl = document.createElement(tagName);
        const attrs = allowedAttrs[tagName] ? [...allowedAttrs['*'], ...allowedAttrs[tagName]] : allowedAttrs['*'];
        for (const attr of attrs) {
          if (node.hasAttribute(attr)) {
            let attrVal = node.getAttribute(attr);
            
            if (attr === 'href') {
              const low = attrVal.trim().toLowerCase();
              if (low.startsWith('javascript:') || low.startsWith('data:') || low.startsWith('vbscript:')) {
                continue;
              }
            }
            if (attr === 'src') {
              const low = attrVal.trim().toLowerCase();
              if (low.startsWith('javascript:') || (low.startsWith('data:') && !low.startsWith('data:image/'))) {
                continue;
              }
            }
            if (attr === 'style') {
              const low = attrVal.toLowerCase();
              if (low.includes('expression') || low.includes('behavior') || low.includes('javascript:') || low.includes('url(')) {
                continue;
              }
            }
            
            cleanEl.setAttribute(attr, attrVal);
          }
        }
        
        for (const child of Array.from(node.childNodes)) {
          const sanitizedChild = sanitizeNode(child);
          if (sanitizedChild) cleanEl.appendChild(sanitizedChild);
        }
        
        return cleanEl;
      }
      
      return null;
    }

    const container = document.createElement('div');
    for (const child of Array.from(doc.body.childNodes)) {
      const sanitizedChild = sanitizeNode(child);
      if (sanitizedChild) container.appendChild(sanitizedChild);
    }
    
    return container.innerHTML;
  }

  getIconHtml(iconName) {
    if (!iconName || iconName === 'none') return '';

    const svgs = {
      info: `
        <svg class="dialog-header-icon" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
      `,
      warning: `
        <svg class="dialog-header-icon" viewBox="0 0 24 24" fill="none" stroke="#ff9500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      `,
      error: `
        <svg class="dialog-header-icon" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      `,
      danger: `
        <svg class="dialog-header-icon" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      `,
      question: `
        <svg class="dialog-header-icon" viewBox="0 0 24 24" fill="none" stroke="#af52de" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      `
    };

    const key = iconName.toLowerCase();
    if (svgs[key]) {
      return svgs[key];
    }

    return `<img class="dialog-header-icon custom-image-icon" src="${this.escapeHtml(iconName)}" alt="icon" onerror="this.style.display='none'" />`;
  }
}