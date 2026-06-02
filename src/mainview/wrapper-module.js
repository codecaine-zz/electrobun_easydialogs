const defaultState = {
  theme: 'dark',
  activeTab: 'simulator',
  dialogType: 'sheet',
  title: 'Metadata Details',
  text: 'Configure your app settings and preview the generated wrapper dialog.',
  width: 520,
  height: 360,
  okLabel: 'Apply',
  cancelLabel: 'Close',
  extraLabel: 'Save Draft',
  formFields: [
    {
      id: crypto.randomUUID(),
      label: 'Project Name',
      type: 'entry',
      required: true,
      options: []
    },
    {
      id: crypto.randomUUID(),
      label: 'Build Mode',
      type: 'dropdown',
      required: false,
      options: ['Debug', 'Release', 'Profile']
    }
  ]
};

export function createWrapper(root, options = {}) {
  if (!root) throw new Error('createWrapper(root) requires a root element.');

  const state = {
    ...structuredClone(defaultState),
    ...options,
    formFields: Array.isArray(options.formFields)
      ? options.formFields.map(normalizeField)
      : structuredClone(defaultState.formFields)
  };

  const els = {};

  function cacheDom() {
    els.themeToggle = root.querySelector('[data-theme-toggle]');
    els.tabButtons = [...root.querySelectorAll('[data-tab]')];
    els.tabViews = [...root.querySelectorAll('[data-view]')];

    els.titleInput = root.querySelector('[data-prop="title"]');
    els.textInput = root.querySelector('[data-prop="text"]');
    els.widthInput = root.querySelector('[data-prop="width"]');
    els.heightInput = root.querySelector('[data-prop="height"]');
    els.okInput = root.querySelector('[data-prop="ok"]');
    els.cancelInput = root.querySelector('[data-prop="cancel"]');
    els.extraInput = root.querySelector('[data-prop="extra"]');

    els.dialogTypeGrid = root.querySelector('[data-dialog-grid]');
    els.previewStatic = root.querySelector('[data-preview-static]');
    els.previewDialog = root.querySelector('[data-preview-dialog]');
    els.responseScreen = root.querySelector('[data-response-screen]');
    els.openPreviewBtn = root.querySelector('[data-open-preview]');
    els.codeOutput = root.querySelector('[data-code-output]');
    els.fieldsList = root.querySelector('[data-fields]');
    els.addFieldBtn = root.querySelector('[data-add-field]');
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
  }

  function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  }

  function switchTab(tabName) {
    state.activeTab = tabName;

    els.tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    els.tabViews.forEach((view) => {
      view.hidden = view.dataset.view !== tabName;
    });
  }

  function updateState(key, value) {
    state[key] = value;
    render();
  }

  function addField() {
    state.formFields.push(normalizeField({ label: 'New Field' }));
    render();
  }

  function removeField(id) {
    state.formFields = state.formFields.filter((field) => field.id !== id);
    render();
  }

  function updateField(id, patch) {
    state.formFields = state.formFields.map((field) =>
      field.id === id ? { ...field, ...patch } : field
    );
    render();
  }

  function renderInputs() {
    if (els.titleInput) els.titleInput.value = state.title;
    if (els.textInput) els.textInput.value = state.text;
    if (els.widthInput) els.widthInput.value = state.width;
    if (els.heightInput) els.heightInput.value = state.height;
    if (els.okInput) els.okInput.value = state.okLabel;
    if (els.cancelInput) els.cancelInput.value = state.cancelLabel;
    if (els.extraInput) els.extraInput.value = state.extraLabel;
  }

  function renderDialogTypes() {
    if (!els.dialogTypeGrid) return;

    const dialogTypes = ['sheet', 'modal', 'alert', 'popover', 'wizard', 'drawer'];

    els.dialogTypeGrid.innerHTML = dialogTypes
      .map((type) => `
        <button
          type="button"
          class="dialog-type-btn ${state.dialogType === type ? 'is-active' : ''}"
          data-set-dialog="${type}"
        >
          ${labelize(type)}
        </button>
      `)
      .join('');
  }

  function renderFields() {
    if (!els.fieldsList) return;

    els.fieldsList.innerHTML = state.formFields
      .map((field) => {
        const optionsValue = Array.isArray(field.options) ? field.options.join(', ') : '';
        const needsOptions = ['dropdown', 'checkbox', 'radio'].includes(field.type);

        return `
          <article class="field-card" data-field-id="${field.id}">
            <div class="field-row">
              <div class="field-main ${needsOptions ? '' : 'two-col'}">
                <input
                  type="text"
                  value="${escapeHtml(field.label)}"
                  data-field-label="${field.id}"
                  placeholder="Field label"
                  spellcheck="false"
                  autocorrect="off"
                  autocapitalize="off"
                  autocomplete="off"
                />

                <select data-field-type="${field.id}">
                  ${renderTypeOptions(field.type)}
                </select>
              </div>

              ${
                needsOptions
                  ? `
                    <div class="field-options">
                      <input
                        type="text"
                        value="${escapeHtml(optionsValue)}"
                        data-field-options="${field.id}"
                        placeholder="Option A, Option B, Option C"
                        spellcheck="false"
                        autocorrect="off"
                        autocapitalize="off"
                        autocomplete="off"
                      />
                    </div>
                  `
                  : ''
              }

              <div class="field-actions">
                <label class="field-check">
                  <input type="checkbox" data-field-required="${field.id}" ${field.required ? 'checked' : ''} />
                  <span>Required</span>
                </label>

                <button type="button" class="remove-btn" data-field-remove="${field.id}">
                  Remove
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderStaticPreview() {
    if (!els.previewStatic) return;

    els.previewStatic.innerHTML = `
      <section class="dialog-shell" style="width: 100%; max-width:${Number(state.width)}px; height:${Number(state.height)}px;">
        <header class="dialog-header">
          <p class="section-label">${escapeHtml(labelize(state.dialogType))}</p>
          <h2>${escapeHtml(state.title)}</h2>
          <p>${escapeHtml(state.text)}</p>
        </header>

        <div class="dialog-body">
          ${state.formFields.map(renderPreviewField).join('')}
        </div>

        <footer class="dialog-footer">
          ${state.extraLabel ? `<button type="button" class="ghost-btn" disabled>${escapeHtml(state.extraLabel)}</button>` : ''}
          <button type="button" class="secondary-btn" disabled>${escapeHtml(state.cancelLabel)}</button>
          <button type="button" class="primary-btn" disabled>${escapeHtml(state.okLabel)}</button>
        </footer>
      </section>
    `;
  }

  function renderLiveDialog() {
    if (!els.previewDialog) return;

    els.previewDialog.innerHTML = `
      <form class="dialog-shell" method="dialog" data-dialog-form style="width: 100%; max-width:${Number(state.width)}px; height:${Number(state.height)}px;">
        <header class="dialog-header">
          <p class="section-label">${escapeHtml(labelize(state.dialogType))}</p>
          <h2>${escapeHtml(state.title)}</h2>
          <p>${escapeHtml(state.text)}</p>
        </header>

        <div class="dialog-body">
          ${state.formFields.map(renderPreviewField).join('')}
        </div>

        <footer class="dialog-footer">
          ${state.extraLabel ? `<button type="button" class="ghost-btn" data-extra-action>${escapeHtml(state.extraLabel)}</button>` : ''}
          <button type="button" class="secondary-btn" data-close-dialog>${escapeHtml(state.cancelLabel)}</button>
          <button type="submit" class="primary-btn" value="submitted">${escapeHtml(state.okLabel)}</button>
        </footer>
      </form>
    `;
  }

  function renderCode() {
    if (!els.codeOutput) return;
    els.codeOutput.textContent = JSON.stringify(getState(), null, 2);
  }

  function showResponse(message) {
    if (!els.responseScreen) return;
    els.responseScreen.innerHTML = message;
  }

  function collectFormResponse() {
    const fieldNames = state.formFields.map((item) => escapeHtml(item.label)).join(', ') || 'None';

    return `
<strong>Simulation result:</strong><br>
Action: ${escapeHtml(els.previewDialog.returnValue || 'closed')}<br>
Dialog: ${escapeHtml(state.title)}<br>
Fields: ${fieldNames}
    `;
  }

  function openDialog() {
    if (!els.previewDialog.open) {
      els.previewDialog.returnValue = '';
      els.previewDialog.showModal();
    }
  }

  function bindStaticEvents() {
    els.themeToggle?.addEventListener('click', toggleTheme);

    els.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    els.titleInput?.addEventListener('input', (e) => updateState('title', e.target.value));
    els.textInput?.addEventListener('input', (e) => updateState('text', e.target.value));
    els.widthInput?.addEventListener('input', (e) => updateState('width', Number(e.target.value) || 520));
    els.heightInput?.addEventListener('input', (e) => updateState('height', Number(e.target.value) || 360));
    els.okInput?.addEventListener('input', (e) => updateState('okLabel', e.target.value));
    els.cancelInput?.addEventListener('input', (e) => updateState('cancelLabel', e.target.value));
    els.extraInput?.addEventListener('input', (e) => updateState('extraLabel', e.target.value));
    els.addFieldBtn?.addEventListener('click', addField);
    els.openPreviewBtn?.addEventListener('click', openDialog);

    els.previewDialog?.addEventListener('close', () => {
      showResponse(collectFormResponse());
    });
  }

  function bindDynamicEvents() {
    root.querySelectorAll('[data-set-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dialogType = btn.dataset.setDialog;
        render();
      });
    });

    root.querySelectorAll('[data-field-label]').forEach((input) => {
      input.addEventListener('input', (e) => {
        updateField(e.target.dataset.fieldLabel, { label: e.target.value });
      });
    });

    root.querySelectorAll('[data-field-type]').forEach((select) => {
      select.addEventListener('change', (e) => {
        updateField(e.target.dataset.fieldType, { type: e.target.value });
      });
    });

    root.querySelectorAll('[data-field-required]').forEach((input) => {
      input.addEventListener('change', (e) => {
        updateField(e.target.dataset.fieldRequired, { required: e.target.checked });
      });
    });

    root.querySelectorAll('[data-field-options]').forEach((input) => {
      input.addEventListener('input', (e) => {
        updateField(e.target.dataset.fieldOptions, {
          options: e.target.value.split(',').map((item) => item.trim()).filter(Boolean)
        });
      });
    });

    root.querySelectorAll('[data-field-remove]').forEach((btn) => {
      btn.addEventListener('click', () => removeField(btn.dataset.fieldRemove));
    });

    root.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        els.previewDialog.close('closed');
      });
    });

    root.querySelectorAll('[data-extra-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        els.previewDialog.close('extra-action');
      });
    });

    bindInteractivePreviewControls(els.previewStatic);
    bindInteractivePreviewControls(els.previewDialog);
  }

  function bindInteractivePreviewControls(container) {
    if (!container) return;

    // 1. Sliders
    container.querySelectorAll('.slider-container').forEach((sliderWrap) => {
      const slider = sliderWrap.querySelector('.dialog-slider');
      const label = sliderWrap.querySelector('.slider-value-label');
      if (slider && label) {
        slider.addEventListener('input', () => {
          label.textContent = slider.value;
        });
      }
    });

    // 2. Clear buttons
    container.querySelectorAll('.input-clearable-wrapper').forEach((wrapper) => {
      const input = wrapper.querySelector('input');
      const clearBtn = wrapper.querySelector('.input-clear-btn');
      if (input && clearBtn) {
        const toggleBtn = () => {
          clearBtn.classList.toggle('is-visible', input.value.length > 0);
        };
        input.addEventListener('input', toggleBtn);
        input.addEventListener('change', toggleBtn);
        clearBtn.addEventListener('click', () => {
          input.value = '';
          toggleBtn();
          input.focus();
        });
        toggleBtn(); // init
      }
    });

    // 3. Stars rating
    container.querySelectorAll('[data-preview-rating-container]').forEach((ratingWrap) => {
      const hiddenInput = ratingWrap.querySelector('input[type="hidden"]');
      const stars = [...ratingWrap.querySelectorAll('.star-btn')];
      if (!hiddenInput || stars.length === 0) return;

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
      };

      stars.forEach((star) => {
        const i = parseInt(star.dataset.starIndex, 10);
        star.addEventListener('click', () => {
          hiddenInput.value = i;
          updateStars(i);
        });
        star.addEventListener('mouseover', () => {
          highlightStars(i);
        });
        star.addEventListener('mouseout', () => {
          updateStars(hiddenInput.value);
        });
      });
      updateStars(hiddenInput.value);
    });

    // 4. Color Pickers
    container.querySelectorAll('.custom-color-picker').forEach((pickerWrap) => {
      const trigger = pickerWrap.querySelector('.color-picker-trigger');
      const hiddenInput = pickerWrap.querySelector('input[type="hidden"]');
      const preview = pickerWrap.querySelector('.color-preview-circle');
      const hexText = pickerWrap.querySelector('.color-hex-text');
      const popover = pickerWrap.querySelector('.color-popover');
      const swatchBtns = [...pickerWrap.querySelectorAll('.swatch-btn')];
      const hexInput = pickerWrap.querySelector('.color-hex-input');
      const nativeColorInput = pickerWrap.querySelector('.color-native-input');

      if (!trigger || !hiddenInput || !preview || !hexText || !popover) return;

      const setColor = (color) => {
        if (!color.startsWith('#')) color = '#' + color;
        if (/^#[0-9A-F]{6}$/i.test(color)) {
          hiddenInput.value = color;
          preview.style.backgroundColor = color;
          hexText.textContent = color.toUpperCase();
          if (hexInput) hexInput.value = color.toUpperCase();
          if (nativeColorInput) nativeColorInput.value = color;
          
          swatchBtns.forEach((btn) => {
            btn.classList.toggle('is-selected', btn.dataset.color.toLowerCase() === color.toLowerCase());
          });
        }
      };

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !popover.hidden;
        popover.hidden = isOpen;
        pickerWrap.classList.toggle('is-open', !isOpen);
      });

      swatchBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          setColor(btn.dataset.color);
          popover.hidden = true;
          pickerWrap.classList.remove('is-open');
        });
      });

      if (hexInput) {
        hexInput.addEventListener('input', () => {
          setColor(hexInput.value);
        });
      }

      if (nativeColorInput) {
        nativeColorInput.addEventListener('input', () => {
          setColor(nativeColorInput.value);
        });
      }

      container.addEventListener('click', (e) => {
        if (!pickerWrap.contains(e.target)) {
          popover.hidden = true;
          pickerWrap.classList.remove('is-open');
        }
      });

      setColor(hiddenInput.value);
    });
  }

  function render() {
    renderInputs();
    renderDialogTypes();
    renderFields();
    renderStaticPreview();
    renderLiveDialog();
    renderCode();
    switchTab(state.activeTab);
    applyTheme(state.theme);
    bindDynamicEvents();
  }

  function getState() {
    return structuredClone(state);
  }

  function destroy() {
    root.innerHTML = '';
  }

  cacheDom();
  bindStaticEvents();
  render();

  return {
    getState,
    setTheme: applyTheme,
    switchTab,
    addField,
    openDialog,
    destroy
  };
}

function normalizeField(field = {}) {
  return {
    id: field.id || crypto.randomUUID(),
    label: field.label || 'Untitled Field',
    type: field.type || 'entry',
    required: Boolean(field.required),
    options: Array.isArray(field.options) ? field.options : []
  };
}

function renderTypeOptions(selectedType) {
  const types = [
    'entry',
    'multiline',
    'password',
    'dropdown',
    'toggle',
    'checkbox',
    'radio',
    'slider',
    'rating',
    'color',
    'number',
    'time',
    'datetime-local',
    'email',
    'url',
    'tel'
  ];

  return types
    .map((type) => `<option value="${type}" ${selectedType === type ? 'selected' : ''}>${labelize(type)}</option>`)
    .join('');
}

function renderPreviewField(field) {
  const label = `<label class="preview-label">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>`;
  const id = field.id;
  const standardAttrs = 'spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off"';

  switch (field.type) {
    case 'multiline':
      return `<div class="preview-field">${label}<textarea rows="6" placeholder="Type here..." ${standardAttrs}></textarea></div>`;

      
    case 'password':
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="password" placeholder="••••••••" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
        
    case 'dropdown':
      return `<div class="preview-field">${label}<select>${(field.options || []).map((option) => `<option>${escapeHtml(option)}</option>`).join('')}</select></div>`;
      
    case 'checkbox':
      return `<div class="preview-field">${label}<div class="stack">${(field.options || []).map((option) => `<label><input type="checkbox" /> ${escapeHtml(option)}</label>`).join('')}</div></div>`;
      
    case 'radio':
      return `<div class="preview-field">${label}<div class="stack">${(field.options || []).map((option) => `<label><input type="radio" name="${field.id}" /> ${escapeHtml(option)}</label>`).join('')}</div></div>`;
      
    case 'toggle':
      return `
        <div class="preview-field dialog-field" style="flex-direction:row; align-items:center; gap:0.5rem; display:flex;">
          <input type="checkbox" class="dialog-toggle" />
          ${label}
        </div>`;
        
    case 'rating':
      return `
        <div class="preview-field" data-preview-rating-container="${id}">
          ${label}
          <input type="hidden" data-preview-rating-input="${id}" value="5" />
          <div class="star-rating">
            <button type="button" class="star-btn is-active" data-star-index="1">★</button>
            <button type="button" class="star-btn is-active" data-star-index="2">★</button>
            <button type="button" class="star-btn is-active" data-star-index="3">★</button>
            <button type="button" class="star-btn is-active" data-star-index="4">★</button>
            <button type="button" class="star-btn is-active" data-star-index="5">★</button>
          </div>
        </div>`;
        
    case 'slider':
      return `
        <div class="preview-field">
          ${label}
          <div class="slider-container">
            <input type="range" class="dialog-slider" min="0" max="100" value="50" />
            <span class="slider-value-label">50</span>
          </div>
        </div>`;
        
    case 'color':
      return `
        <div class="preview-field">
          ${label}
          <div class="custom-color-picker">
            <div class="color-picker-trigger" tabIndex="0">
              <span class="color-preview-circle" style="background-color: #0a84ff;"></span>
              <span class="color-hex-text">#0A84FF</span>
              <span class="chevron">▼</span>
            </div>
            <input type="hidden" value="#0a84ff" />
            
            <div class="color-popover" hidden>
              <div class="color-swatch-grid">
                <button type="button" class="swatch-btn" data-color="#0a84ff" style="background-color: #0a84ff;" title="#0a84ff"></button>
                <button type="button" class="swatch-btn" data-color="#34c759" style="background-color: #34c759;" title="#34c759"></button>
                <button type="button" class="swatch-btn" data-color="#ff9500" style="background-color: #ff9500;" title="#ff9500"></button>
                <button type="button" class="swatch-btn" data-color="#ff3b30" style="background-color: #ff3b30;" title="#ff3b30"></button>
                <button type="button" class="swatch-btn" data-color="#af52de" style="background-color: #af52de;" title="#af52de"></button>
                <button type="button" class="swatch-btn" data-color="#ff2d55" style="background-color: #ff2d55;" title="#ff2d55"></button>
                <button type="button" class="swatch-btn" data-color="#5856d6" style="background-color: #5856d6;" title="#5856d6"></button>
                <button type="button" class="swatch-btn" data-color="#00c7be" style="background-color: #00c7be;" title="#00c7be"></button>
                <button type="button" class="swatch-btn" data-color="#1c1c1e" style="background-color: #1c1c1e;" title="#1c1c1e"></button>
                <button type="button" class="swatch-btn" data-color="#8e8e93" style="background-color: #8e8e93;" title="#8e8e93"></button>
                <button type="button" class="swatch-btn" data-color="#bf5af2" style="background-color: #bf5af2;" title="#bf5af2"></button>
                <button type="button" class="swatch-btn" data-color="#ffffff" style="background-color: #ffffff; border: 1px solid var(--border);" title="#ffffff"></button>
              </div>
              <div class="color-custom-input-row">
                <input type="text" class="color-hex-input" value="#0a84ff" placeholder="#HEX" ${standardAttrs}>
                <input type="color" class="color-native-input" value="#0a84ff">
              </div>
            </div>
          </div>
        </div>`;
        
    case 'number':
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="number" placeholder="0" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
        
    case 'email':
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="email" placeholder="name@example.com" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
        
    case 'url':
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="url" placeholder="https://example.com" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
        
    case 'tel':
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="tel" placeholder="(555) 555-5555" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
        
    case 'time':
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="time" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
        
    case 'datetime-local':
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="datetime-local" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
        
    default:
      return `
        <div class="preview-field">
          ${label}
          <div class="input-clearable-wrapper">
            <input type="text" placeholder="Enter value" data-preview-input="${id}" ${standardAttrs} />
            <button type="button" class="input-clear-btn" data-preview-clear="${id}" aria-label="Clear field">&times;</button>
          </div>
        </div>`;
  }
}

function labelize(value) {
  return String(value)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}