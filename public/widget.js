/**
 * Leaveesy Widget
 * Embed this script on your website to track cancellation events
 * Usage: <script src="/widget.js" data-company-id="YOUR_COMPANY_ID"></script>
 */

(function() {
  'use strict';

  // Get company ID from script tag (attribute or query param)
  var script = document.currentScript || document.querySelector('script[src*="widget.js"]');
  var companyId = null;
  
  console.log('Leaveesy Widget: Script element:', script);
  
  if (script) {
    // Try attribute first
    companyId = script.getAttribute('data-company-id');
    console.log('Leaveesy Widget: Company ID from attribute:', companyId);
    
    // If not found, try URL query parameter
    if (!companyId && script.src) {
      try {
        var scriptUrl = new URL(script.src);
        companyId = scriptUrl.searchParams.get('data-company-id');
        console.log('Leaveesy Widget: Company ID from URL param:', companyId);
        console.log('Leaveesy Widget: Script src:', script.src);
      } catch (e) {
        console.error('Leaveesy Widget: Failed to parse script URL:', e);
      }
    }
  }

  if (!companyId) {
    console.error('Leaveesy Widget: data-company-id attribute or query parameter is required');
    return;
  }

  // Initialize leaveesy global object
  window.leaveesy = window.leaveesy || {
    initialized: false,
    companyId: companyId,
    queue: [],
    modal: null,
    config: null,
    configPromise: null,
    pendingSession: null,
    _pfModal: null,
    _pf: null,
    
    init: function(options) {
      this.initialized = true;
      this.options = options || {};
      
      // Process queued events
      while (this.queue.length > 0) {
        var event = this.queue.shift();
        this.track(event.name, event.data);
      }
      
      // Prefetch company branding config for instant pre-form rendering
      this.prefetchConfig();
      
      // Dispatch ready event
      var event = new CustomEvent('leaveesyReady');
      window.dispatchEvent(event);
      
      console.log('Leaveesy Widget initialized for company:', companyId);
    },
    
    _getApiOrigin: function() {
      var script = document.currentScript || document.querySelector('script[src*="widget.js"]');
      if (script && script.src) {
        try { return new URL(script.src).origin; } catch (e) {}
      }
      return 'https://leaveesy.vercel.app';
    },

    // Fetch company branding config on page load; cache in localStorage (5 min TTL)
    prefetchConfig: function() {
      var self = this;
      var storageKey = 'leavefix_cfg_' + this.companyId;
      var TTL = 5 * 60 * 1000;

      try {
        var raw = window.localStorage.getItem(storageKey);
        if (raw) {
          var cached = JSON.parse(raw);
          if (cached && cached.config && cached.fetchedAt && (Date.now() - cached.fetchedAt) < TTL) {
            this.config = cached.config;
            this.preloadLogo();
            return;
          }
        }
      } catch (e) {}

      var origin = this._getApiOrigin();
      var configUrl = origin + '/api/widget/config?company_id=' + encodeURIComponent(this.companyId);
      var attempt = function(retriesLeft) {
        return fetch(configUrl)
          .then(function(r) { return r.json(); })
          .then(function(res) {
            if (res && res.config) {
              self.config = res.config;
              self.preloadLogo();
              try {
                window.localStorage.setItem(storageKey, JSON.stringify({ config: res.config, fetchedAt: Date.now() }));
              } catch (e) {}
              if (self._pf) self._pfApply(res.config);
              console.log('LeaveFix Widget: branding config loaded for', self.companyId);
            } else {
              console.log('LeaveFix Widget: no branding config returned for', self.companyId);
            }
            return res && res.config ? res.config : null;
          })
          .catch(function(err) {
            console.warn('LeaveFix Widget: config fetch failed, retrying...', err);
            if (retriesLeft > 0) {
              return new Promise(function(resolve) {
                setTimeout(function() { resolve(attempt(retriesLeft - 1)); }, 1500);
              });
            }
            return null;
          });
      };
      this.configPromise = attempt(2);
    },

    preloadLogo: function() {
      if (this.config && this.config.company_logo) {
        var img = new Image();
        img.src = this.config.company_logo;
      }
    },

    _applyCardBg: function(el, style, color) {
      switch (style) {
        case 'mesh':
          el.style.background = 'radial-gradient(at 40% 20%,' + color + ' 0px, transparent 50%),radial-gradient(at 80% 0%,' + color + ' 0px, transparent 50%),radial-gradient(at 0% 50%,' + color + ' 0px, transparent 50%),radial-gradient(at 80% 50%,' + color + ' 0px, transparent 50%),radial-gradient(at 0% 100%,' + color + ' 0px, transparent 50%),radial-gradient(at 80% 100%,' + color + ' 0px, transparent 50%)';
          break;
        case 'aurora':
          el.style.background = 'linear-gradient(135deg,' + color + ' 0%, transparent 50%),linear-gradient(225deg,' + color + ' 0%, transparent 50%),linear-gradient(45deg,' + color + ' 0%, transparent 50%)';
          break;
        case 'dots':
          el.style.backgroundImage = 'radial-gradient(circle,' + color + ' 1.5px, transparent 1.5px)';
          el.style.backgroundSize = '22px 22px';
          break;
        case 'layers':
          el.style.background = 'linear-gradient(180deg,' + color + ' 0%, transparent 100%)';
          break;
        default:
          el.style.background = 'radial-gradient(circle at 20% 20%,' + color + ' 0%, transparent 50%),radial-gradient(circle at 80% 80%,' + color + ' 0%, transparent 50%)';
      }
    },

    // Update an open pre-form modal when branding config arrives late
    _pfApply: function(cfg) {
      if (!cfg || !this._pf) return;
      var pf = this._pf;
      var brand = cfg.brand_color || '#2563eb';
      var textColor = cfg.text_color || '#1f2937';
      pf.state.brand = brand;
      pf.state.textColor = textColor;

      if (cfg.company_name) pf.nameText.textContent = cfg.company_name;
      if (cfg.company_logo) {
        pf.logoImg.src = cfg.company_logo;
        pf.logoImg.style.display = 'block';
        pf.logoInitial.style.display = 'none';
      } else {
        pf.logoImg.style.display = 'none';
        pf.logoInitial.style.display = 'flex';
        pf.logoInitial.textContent = (cfg.company_name || 'E').charAt(0).toUpperCase();
        pf.logoInitial.style.backgroundColor = brand;
      }
      if (cfg.pre_form_title) pf.titleEl.textContent = cfg.pre_form_title;
      if (cfg.pre_form_description) pf.descEl.textContent = cfg.pre_form_description;
      pf.btn.style.backgroundColor = cfg.button_color || brand;
      pf.btn.style.color = cfg.button_text_color || '#ffffff';
      pf.titleEl.style.color = textColor;
      pf.descEl.style.color = textColor;
      pf.card.style.backgroundColor = cfg.solid_background_color || (cfg.background_style === 'none' ? 'transparent' : '#ffffff');
      if (cfg.background_style && cfg.background_style !== 'none') {
        pf.bgLayer.style.display = 'block';
        this._applyCardBg(pf.bgLayer, cfg.background_style, brand);
      } else {
        pf.bgLayer.style.display = 'none';
      }
      pf.nameWrap.style.display = cfg.show_name_field === false ? 'none' : 'block';
      pf.emailWrap.style.display = cfg.show_email_field === false ? 'none' : 'block';
      pf.nameLabel.textContent = cfg.require_name ? 'Your name' : 'Your name (optional)';
      pf.emailLabel.textContent = cfg.require_email ? 'Your email' : 'Your email (optional)';
      pf.nameInput.onfocus = function() { this.style.borderColor = pf.state.brand; this.style.boxShadow = '0 0 0 3px ' + pf.state.brand + '33'; };
      pf.emailInput.onfocus = function() { this.style.borderColor = pf.state.brand; this.style.boxShadow = '0 0 0 3px ' + pf.state.brand + '33'; };
      pf.nameInput.onblur = function() { this.style.borderColor = '#e5e7eb'; this.style.boxShadow = 'none'; };
      pf.emailInput.onblur = function() { this.style.borderColor = '#e5e7eb'; this.style.boxShadow = 'none'; };
    },

    _postEvent: function(payload, apiUrl) {
      return fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).then(function(response) {
        if (!response.ok) return { success: false };
        return response.text().then(function(text) {
          try { return JSON.parse(text); } catch (e) { return { success: false }; }
        });
      }).catch(function() { return { success: false }; });
    },

    showModal: function(url) {
      // Remove existing modal if any
      if (this.modal) {
        document.body.removeChild(this.modal);
      }
      
      // Hide body scroll
      document.body.style.overflow = 'hidden';
      
      // Create modal overlay
      var modal = document.createElement('div');
      modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;';
      
      // Create modal container
      var container = document.createElement('div');
      container.style.cssText = 'background:white;border-radius:16px;max-width:600px;width:90%;height:85vh;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);position:relative;';
      
      // Create close button
      var closeBtn = document.createElement('button');
      closeBtn.innerHTML = '×';
      closeBtn.style.cssText = 'position:absolute;top:16px;right:16px;background:none;border:none;font-size:28px;cursor:pointer;color:#666;padding:8px;line-height:1;z-index:10;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;transition:background-color 0.2s;';
      closeBtn.onclick = function() {
        document.body.removeChild(modal);
        document.body.style.overflow = '';
        window.leaveesy.modal = null;
      };
      
      closeBtn.onmouseover = function() {
        closeBtn.style.backgroundColor = 'rgba(0,0,0,0.05)';
      };
      
      closeBtn.onmouseout = function() {
        closeBtn.style.backgroundColor = 'transparent';
      };
      
      // Create iframe
      var iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.style.cssText = 'width:100%;height:100%;border:none;border-radius:16px;overflow:hidden;';
      
      // Assemble modal
      container.appendChild(closeBtn);
      container.appendChild(iframe);
      modal.appendChild(container);
      
      // Add to DOM
      document.body.appendChild(modal);
      this.modal = modal;
      
      // Listen for messages from iframe
      var messageHandler = function(e) {
        if (e.data && e.data.type === 'leaveesy-continue') {
          console.log('Leaveesy Widget: Received continue message, sessionId:', e.data.sessionId);
          // Close modal
          document.body.removeChild(modal);
          document.body.style.overflow = '';
          window.leaveesy.modal = null;
          window.removeEventListener('message', messageHandler);
          
          // Navigate to interview
          var script = document.currentScript || document.querySelector('script[src*="widget.js"]');
          var interviewUrl;
          if (script && script.src) {
            var scriptUrl = new URL(script.src);
            interviewUrl = scriptUrl.origin + '/interview/' + e.data.sessionId;
          } else {
            interviewUrl = 'https://leaveesy.vercel.app/interview/' + e.data.sessionId;
          }
          window.location.href = interviewUrl;
        }
      };
      window.addEventListener('message', messageHandler);
      
      // Close on escape key
      var escapeHandler = function(e) {
        if (e.key === 'Escape' && window.leaveesy.modal) {
          document.body.removeChild(window.leaveesy.modal);
          document.body.style.overflow = '';
          window.leaveesy.modal = null;
          document.removeEventListener('keydown', escapeHandler);
          window.removeEventListener('message', messageHandler);
        }
      };
      document.addEventListener('keydown', escapeHandler);
      
      // Close on backdrop click
      modal.onclick = function(e) {
        if (e.target === modal && window.leaveesy.modal) {
          document.body.removeChild(window.leaveesy.modal);
          document.body.style.overflow = '';
          window.leaveesy.modal = null;
          document.removeEventListener('keydown', escapeHandler);
          window.removeEventListener('message', messageHandler);
        }
      };
    },
    
    track: function(eventName, data) {
      if (!this.initialized) {
        this.queue.push({ name: eventName, data: data });
        return;
      }

      // For SignOut, CancelSubscription, DeleteAccount events, show the pre-form instantly
      var isExitEvent = (eventName === 'SignOut' || eventName === 'CancelSubscription' || eventName === 'DeleteAccount');
      if (isExitEvent) {
        this.showPreFormModal();
      }

      var payload = {
        company_id: this.companyId,
        event_name: eventName,
        event_data: data || {},
        timestamp: new Date().toISOString(),
        url: window.location.href,
        user_agent: navigator.userAgent
      };

      var apiUrl = this._getApiOrigin() + '/api/widget/events';
      var self = this;
      var sessionPromise = this._postEvent(payload, apiUrl);

      if (isExitEvent) {
        this.pendingSession = sessionPromise;
        sessionPromise.then(function(res) {
          // Apply branding returned with the session response (fallback if config prefetch failed)
          if (res && res.config) {
            self.config = res.config;
            self.preloadLogo();
            try {
              window.localStorage.setItem('leavefix_cfg_' + self.companyId, JSON.stringify({ config: res.config, fetchedAt: Date.now() }));
            } catch (e) {}
            if (self._pf) self._pfApply(res.config);
          }
          // If the plan limit was hit before the user submitted, show the upgrade modal
          if (res && res.error === 'limit_reached' && self.modal && self.modal === self._pfModal) {
            self.closeModal();
            self.showUpgradeModal(res.message, res.planName, res.currentUsage, res.limit);
          }
        });
      }

      console.log('LeaveFix Widget: Tracked event', eventName, payload);
    },
    
    showPreFormModal: function() {
      var self = this;
      if (this.modal) {
        try { document.body.removeChild(this.modal); } catch (e) {}
      }

      // Hide body scroll
      document.body.style.overflow = 'hidden';

      // Use prefetched/cached branding; falls back to clean defaults so the form renders instantly
      var cfg = this.config || {};
      var brand = cfg.brand_color || '#2563eb';
      var formStyle = cfg.pre_form_style || 'professional';
      var bgStyle = cfg.background_style || 'gradient';
      var companyName = cfg.company_name || 'Your Company';
      var textColor = cfg.text_color || '#1f2937';
      var apiOrigin = this._getApiOrigin();
      var isCasual = formStyle === 'casual';
      var isMinimal = formStyle === 'minimal';

      // Modal overlay
      var modal = document.createElement('div');
      modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';

      // Card
      var card = document.createElement('div');
      card.style.cssText = 'background:' + (cfg.solid_background_color || (bgStyle === 'none' ? 'transparent' : '#ffffff')) + ';border-radius:' + (isCasual ? '24px' : '16px') + ';max-width:520px;width:100%;padding:32px;box-shadow:' + (isMinimal ? 'none' : '0 25px 50px -12px rgba(0,0,0,0.25)') + ';position:relative;overflow:hidden;box-sizing:border-box;';

      // Brand-tinted background layer
      var bgLayer = document.createElement('div');
      bgLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0.18;';
      if (bgStyle !== 'none') {
        this._applyCardBg(bgLayer, bgStyle, brand);
      } else {
        bgLayer.style.display = 'none';
      }
      card.appendChild(bgLayer);

      var content = document.createElement('div');
      content.style.cssText = 'position:relative;z-index:1;';

      // Company brand row (logo + name)
      var brandRow = document.createElement('div');
      brandRow.style.cssText = 'display:flex;align-items:center;gap:12px;margin-bottom:20px;' + (isMinimal ? 'display:none;' : '');

      var logoBox = document.createElement('div');
      logoBox.style.cssText = 'width:40px;height:40px;border-radius:8px;overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;';
      var logoImg = document.createElement('img');
      logoImg.style.cssText = 'width:100%;height:100%;object-fit:contain;display:' + (cfg.company_logo ? 'block' : 'none') + ';';
      if (cfg.company_logo) logoImg.src = cfg.company_logo;
      var logoInitial = document.createElement('div');
      logoInitial.style.cssText = 'width:100%;height:100%;display:' + (cfg.company_logo ? 'none' : 'flex') + ';align-items:center;justify-content:center;color:#ffffff;font-weight:700;font-size:14px;background:' + brand + ';';
      logoInitial.textContent = (companyName.charAt(0) || 'E').toUpperCase();
      logoBox.appendChild(logoImg);
      logoBox.appendChild(logoInitial);

      var nameCol = document.createElement('div');
      nameCol.style.cssText = 'display:flex;flex-direction:column;';
      var nameText = document.createElement('span');
      nameText.style.cssText = 'font-size:14px;font-weight:600;color:' + textColor + ';';
      nameText.textContent = companyName;
      var exitLabel = document.createElement('span');
      exitLabel.style.cssText = 'font-size:12px;color:#6b7280;';
      exitLabel.textContent = 'Exit Interview';
      nameCol.appendChild(nameText);
      nameCol.appendChild(exitLabel);
      brandRow.appendChild(logoBox);
      brandRow.appendChild(nameCol);

      // Title + description
      var titleEl = document.createElement('h2');
      titleEl.style.cssText = 'font-size:' + (isCasual ? '30px' : isMinimal ? '20px' : '24px') + ';font-weight:' + (isMinimal ? '500' : '700') + ';color:' + textColor + ';margin:0 0 8px;line-height:1.25;letter-spacing:-0.02em;';
      titleEl.textContent = cfg.pre_form_title || "We're sorry to see you go";
      var descEl = document.createElement('p');
      descEl.style.cssText = 'font-size:' + (isCasual ? '18px' : isMinimal ? '14px' : '16px') + ';color:' + textColor + ';opacity:0.75;margin:0 0 24px;line-height:1.5;';
      descEl.textContent = cfg.pre_form_description || 'Help us improve by sharing your feedback';

      // Input builder
      function makeField(labelText, type, placeholder) {
        var wrap = document.createElement('div');
        wrap.style.cssText = 'margin-bottom:16px;';
        var label = document.createElement('label');
        label.style.cssText = 'display:block;font-size:14px;font-weight:500;color:' + textColor + ';margin-bottom:6px;';
        label.textContent = labelText;
        var input = document.createElement('input');
        input.type = type;
        input.placeholder = placeholder;
        input.style.cssText = 'width:100%;height:48px;padding:0 14px;border:1px solid #e5e7eb;border-radius:' + (isCasual ? '14px' : '8px') + ';font-size:15px;color:' + textColor + ';box-sizing:border-box;outline:none;background:#ffffff;';
        input.onfocus = function() { this.style.borderColor = brand; this.style.boxShadow = '0 0 0 3px ' + brand + '33'; };
        input.onblur = function() { this.style.borderColor = '#e5e7eb'; this.style.boxShadow = 'none'; };
        wrap.appendChild(label);
        wrap.appendChild(input);
        return { wrap: wrap, input: input, label: label };
      }

      var nameField = makeField(cfg.require_name ? 'Your name' : 'Your name (optional)', 'text', 'John Doe');
      var emailField = makeField(cfg.require_email ? 'Your email' : 'Your email (optional)', 'email', 'john@example.com');
      if (cfg.show_name_field === false) nameField.wrap.style.display = 'none';
      if (cfg.show_email_field === false) emailField.wrap.style.display = 'none';

      var errEl = document.createElement('p');
      errEl.style.cssText = 'display:none;font-size:13px;color:#dc2626;margin:0 0 12px;';

      // Start button
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = 'width:100%;height:48px;border:none;border-radius:' + (isCasual ? '999px' : isMinimal ? '8px' : '8px') + ';background:' + (cfg.button_color || brand) + ';color:' + (cfg.button_text_color || '#ffffff') + ';font-size:' + (isCasual ? '18px' : '15px') + ';font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;transition:opacity 0.15s;';
      btn.innerHTML = 'Start Conversation <span style="font-size:16px;">&rarr;</span>';

      var footEl = document.createElement('p');
      footEl.style.cssText = 'text-align:center;font-size:12px;color:#6b7280;margin:16px 0 0;' + (isMinimal ? 'display:none;' : '');
      footEl.textContent = 'Your responses will help us improve our service';

      content.appendChild(brandRow);
      content.appendChild(titleEl);
      content.appendChild(descEl);
      content.appendChild(nameField.wrap);
      content.appendChild(emailField.wrap);
      content.appendChild(errEl);
      content.appendChild(btn);
      content.appendChild(footEl);
      card.appendChild(content);

      // Close button
      var closeBtn = document.createElement('button');
      closeBtn.innerHTML = '&times;';
      closeBtn.setAttribute('aria-label', 'Close');
      closeBtn.style.cssText = 'position:absolute;top:12px;right:12px;z-index:5;background:none;border:none;font-size:28px;cursor:pointer;color:#666;padding:8px;line-height:1;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;transition:background-color 0.2s;';
      closeBtn.onclick = function() {
        self.closeModal();
      };
      closeBtn.onmouseover = function() { closeBtn.style.backgroundColor = 'rgba(0,0,0,0.05)'; };
      closeBtn.onmouseout = function() { closeBtn.style.backgroundColor = 'transparent'; };
      card.appendChild(closeBtn);

      modal.appendChild(card);
      document.body.appendChild(modal);
      this.modal = modal;
      this._pfModal = modal;

      // Store refs so late-arriving branding can update the open modal
      this._pf = {
        card: card,
        bgLayer: bgLayer,
        logoImg: logoImg,
        logoInitial: logoInitial,
        nameText: nameText,
        titleEl: titleEl,
        descEl: descEl,
        btn: btn,
        nameWrap: nameField.wrap,
        emailWrap: emailField.wrap,
        nameLabel: nameField.label,
        emailLabel: emailField.label,
        nameInput: nameField.input,
        emailInput: emailField.input,
        state: { brand: brand, textColor: textColor }
      };
      // If config was cached, make sure DOM matches it exactly
      if (this.config) this._pfApply(this.config);

      // Submit: attach name/email to the session, then go straight to the interview
      var submitting = false;
      var doStart = function() {
        if (submitting || self.modal !== modal) return;

        var liveCfg = self.config || {};
        var nameVisible = liveCfg.show_name_field !== false;
        var emailVisible = liveCfg.show_email_field !== false;
        var name = nameField.input.value.trim();
        var email = emailField.input.value.trim();

        // Validate required fields per workspace customization
        if (liveCfg.require_name && nameVisible && !name) {
          errEl.textContent = 'Please enter your name.';
          errEl.style.display = 'block';
          return;
        }
        if (liveCfg.require_email && emailVisible && !email) {
          errEl.textContent = 'Please enter your email.';
          errEl.style.display = 'block';
          return;
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errEl.textContent = 'Please enter a valid email address.';
          errEl.style.display = 'block';
          return;
        }

        submitting = true;
        btn.disabled = true;
        btn.style.opacity = '0.7';
        btn.style.cursor = 'default';
        btn.innerHTML = 'Starting Conversation&hellip;';
        errEl.style.display = 'none';

        Promise.resolve(self.pendingSession).then(function(res) {
          res = res || {};
          if (res.interviewSessionId) {
            var updatePayload = { session_id: res.interviewSessionId };
            if (name) updatePayload.customer_name = name;
            if (email) updatePayload.customer_email = email;
            fetch(apiOrigin + '/api/widget/update-session', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatePayload)
            }).catch(function() {}).then(function() {
              window.location.href = apiOrigin + '/interview/' + res.interviewSessionId;
            });
          } else if (res.error === 'limit_reached') {
            if (self.modal === modal) {
              self.closeModal();
              self.showUpgradeModal(res.message, res.planName, res.currentUsage, res.limit);
            }
          } else {
            errEl.textContent = 'Something went wrong. Please try again.';
            errEl.style.display = 'block';
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.innerHTML = 'Start Conversation <span style="font-size:16px;">&rarr;</span>';
            submitting = false;
          }
        });
      };

      btn.onclick = doStart;
      nameField.input.onkeydown = function(e) { if (e.key === 'Enter') doStart(); };
      emailField.input.onkeydown = function(e) { if (e.key === 'Enter') doStart(); };

      // Focus first input for convenience
      setTimeout(function() { try { nameField.input.focus(); } catch (e) {} }, 50);
    },

    updateModalWithIframe: function(url) {
      if (!this.modal) return;

      var container = this.modal.querySelector('div');
      var spinner = document.getElementById('leaveesy-loading-spinner');

      if (spinner) {
        spinner.remove();
      }

      // Create iframe
      var iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.style.cssText = 'width:100%;height:100%;border:none;border-radius:16px;overflow:hidden;';

      container.appendChild(iframe);
    },
    
    closeModal: function() {
      if (this.modal) {
        try { document.body.removeChild(this.modal); } catch (e) {}
        document.body.style.overflow = '';
        this.modal = null;
        this._pfModal = null;
        this._pf = null;
      }
    },
    
    showUpgradeModal: function(message, planName, currentUsage, limit) {
      // Remove existing modal if any
      if (this.modal) {
        document.body.removeChild(this.modal);
      }
      
      // Hide body scroll
      document.body.style.overflow = 'hidden';
      
      // Create modal overlay
      var modal = document.createElement('div');
      modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;';
      
      // Create modal container
      var container = document.createElement('div');
      container.style.cssText = 'background:white;border-radius:16px;max-width:450px;width:90%;padding:32px;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);position:relative;text-align:center;';
      
      // Create close button
      var closeBtn = document.createElement('button');
      closeBtn.innerHTML = '×';
      closeBtn.style.cssText = 'position:absolute;top:16px;right:16px;background:none;border:none;font-size:28px;cursor:pointer;color:#666;padding:8px;line-height:1;z-index:10;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;transition:background-color 0.2s;';
      closeBtn.onclick = function() {
        document.body.removeChild(modal);
        document.body.style.overflow = '';
        window.leaveesy.modal = null;
      };
      
      closeBtn.onmouseover = function() {
        closeBtn.style.backgroundColor = 'rgba(0,0,0,0.05)';
      };
      
      closeBtn.onmouseout = function() {
        closeBtn.style.backgroundColor = 'transparent';
      };
      
      // Content
      container.innerHTML = `
        <div style="font-size:48px;margin-bottom:16px;">📊</div>
        <h2 style="font-size:24px;font-weight:600;margin-bottom:12px;color:#1a1a1a;">Limit Reached</h2>
        <p style="color:#666;margin-bottom:24px;line-height:1.5;">${message || 'You have reached your monthly interview limit.'}</p>
        <div style="background:#f3f4f6;border-radius:8px;padding:16px;margin-bottom:24px;">
          <p style="font-size:14px;color:#666;margin:0;">Current Usage: <strong>${currentUsage}/${limit}</strong></p>
          <p style="font-size:14px;color:#666;margin:4px 0 0;">Plan: <strong>${planName}</strong></p>
        </div>
        <a href="${window.location.origin}/pricing" style="display:inline-block;padding:12px 24px;background:#2563eb;color:white;text-decoration:none;border-radius:8px;font-weight:500;transition:background-color 0.2s;">
          Upgrade Plan
        </a>
      `;
      
      // Assemble modal
      container.appendChild(closeBtn);
      modal.appendChild(container);
      document.body.appendChild(modal);
      this.modal = modal;
      
      // Close on escape key
      var escapeHandler = function(e) {
        if (e.key === 'Escape' && window.leaveesy.modal) {
          document.body.removeChild(window.leaveesy.modal);
          document.body.style.overflow = '';
          window.leaveesy.modal = null;
          document.removeEventListener('keydown', escapeHandler);
        }
      };
      document.addEventListener('keydown', escapeHandler);
      
      // Close on backdrop click
      modal.onclick = function(e) {
        if (e.target === modal && window.leaveesy.modal) {
          document.body.removeChild(window.leaveesy.modal);
          document.body.style.overflow = '';
          window.leaveesy.modal = null;
          document.removeEventListener('keydown', escapeHandler);
        }
      };
    }
  };

  // Auto-initialize if data-company-id is present
  if (companyId) {
    window.leaveesy.init();
  }

})();
