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
    
    init: function(options) {
      this.initialized = true;
      this.options = options || {};
      
      // Process queued events
      while (this.queue.length > 0) {
        var event = this.queue.shift();
        this.track(event.name, event.data);
      }
      
      // Dispatch ready event
      var event = new CustomEvent('leaveesyReady');
      window.dispatchEvent(event);
      
      console.log('Leaveesy Widget initialized for company:', companyId);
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

      // For SignOut, CancelSubscription, DeleteAccount events, show pre-form modal immediately with loading state
      if ((eventName === 'SignOut' || eventName === 'CancelSubscription' || eventName === 'DeleteAccount')) {
        this.showPreFormModal();
      }

      // Send event to backend
      var payload = {
        company_id: this.companyId,
        event_name: eventName,
        event_data: data || {},
        timestamp: new Date().toISOString(),
        url: window.location.href,
        user_agent: navigator.userAgent
      };

      // Determine API URL from widget script source (cross-origin support)
      var script = document.currentScript || document.querySelector('script[src*="widget.js"]');
      var apiUrl;
      if (script && script.src) {
        var scriptUrl = new URL(script.src);
        apiUrl = scriptUrl.origin + '/api/widget/events';
      } else {
        apiUrl = (window.location.origin || 'http://localhost:8080') + '/api/widget/events';
      }

      // Use fetch with proper headers for JSON content type
      console.log('Leaveesy Widget: Sending event to API:', apiUrl);
      console.log('Leaveesy Widget: Request payload:', payload);
      fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        keepalive: true
      }).then(function(response) {
        console.log('Leaveesy Widget: Response received, status:', response.status);
        console.log('Leaveesy Widget: Response headers:', response.headers);

        if (!response.ok) {
          console.error('Leaveesy Widget: Failed to send event, status:', response.status);
          if (window.leaveesy.modal) {
            window.leaveesy.closeModal();
          }
          return;
        }

        // Parse response to get interview session ID
        return response.text().then(function(text) {
          console.log('Leaveesy Widget: Raw response text:', text);
          try {
            var data = JSON.parse(text);
            console.log('Leaveesy Widget: Parsed response data:', data);
            console.log('Leaveesy Widget: Event name:', eventName);
            console.log('Leaveesy Widget: Has interviewSessionId:', !!data.interviewSessionId);
            console.log('Leaveesy Widget: interviewSessionId value:', data.interviewSessionId);

            // If this is a SignOut, CancelSubscription, or DeleteAccount event and we got an interview session ID, update pre-form modal
            if ((eventName === 'SignOut' || eventName === 'CancelSubscription' || eventName === 'DeleteAccount') && data.interviewSessionId) {
              console.log('Leaveesy Widget: Updating pre-form modal for event:', eventName, 'session:', data.interviewSessionId);

              // Get the leaveesy URL from the script source
              var script = document.currentScript || document.querySelector('script[src*="widget.js"]');
              var leaveesyUrl;
              if (script && script.src) {
                try {
                  var scriptUrl = new URL(script.src);
                  leaveesyUrl = scriptUrl.origin + '/pre-form/' + data.interviewSessionId + '?modal=true';
                } catch (e) {
                  console.error('Leaveesy Widget: Failed to parse script URL:', e);
                  leaveesyUrl = 'https://leaveesy.vercel.app/pre-form/' + data.interviewSessionId + '?modal=true';
                }
              } else {
                leaveesyUrl = 'https://leaveesy.vercel.app/pre-form/' + data.interviewSessionId + '?modal=true';
              }

              console.log('Leaveesy Widget: Pre-form URL:', leaveesyUrl);

              // Update existing modal with actual pre-form iframe
              window.leaveesy.updateModalWithIframe(leaveesyUrl);
            } else if (data.error === 'limit_reached') {
              // Show upgrade modal instead of pre-form
              console.log('Leaveesy Widget: Limit reached, showing upgrade modal');
              window.leaveesy.closeModal();
              window.leaveesy.showUpgradeModal(data.message, data.planName, data.currentUsage, data.limit);
            } else {
              console.log('Leaveesy Widget: Not showing modal - conditions not met');
              console.log('Leaveesy Widget: eventName:', eventName, 'interviewSessionId:', data.interviewSessionId);
              if (window.leaveesy.modal) {
                window.leaveesy.closeModal();
              }
            }
          } catch (parseError) {
            console.error('Leaveesy Widget: Failed to parse JSON response:', parseError);
            if (window.leaveesy.modal) {
              window.leaveesy.closeModal();
            }
          }
        });
      }).catch(function(error) {
        console.error('Leaveesy Widget: Failed to send event', error);
        if (window.leaveesy.modal) {
          window.leaveesy.closeModal();
        }
      });

      console.log('Leaveesy Widget: Tracked event', eventName, payload);
    },
    
    showPreFormModal: function() {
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

      // Add loading spinner
      var spinner = document.createElement('div');
      spinner.id = 'leaveesy-loading-spinner';
      spinner.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%, -50%);';
      spinner.innerHTML = '<div style="width:40px;height:40px;border:4px solid #f3f3f3;border-top:4px solid #2563eb;border-radius:50%;animation:spin 1s linear infinite;"></div><style>@keyframes spin {0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}</style>';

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

      // Assemble modal
      container.appendChild(closeBtn);
      container.appendChild(spinner);
      modal.appendChild(container);
      document.body.appendChild(modal);
      this.modal = modal;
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
        document.body.removeChild(this.modal);
        document.body.style.overflow = '';
        this.modal = null;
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
