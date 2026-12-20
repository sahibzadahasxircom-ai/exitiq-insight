import { createFileRoute, useRouter, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Code, 
  Webhook, 
  Zap, 
  Check, 
  AlertCircle, 
  RefreshCw, 
  Trash2,
  Plus,
  Settings,
  X
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { IntegrationModals } from "@/components/integrations/IntegrationModals";
import { getWidgetScriptUrl, getWebhookUrl } from "@/lib/config";

interface IntegrationData {
  id: string;
  integration_type: "javascript" | "webhook";
  status: "not_connected" | "waiting_for_verification" | "connected" | "listening_for_events";
  config: any;
  connected_at: string | null;
  last_event_at: string | null;
  last_error: string | null;
  created_at: string;
  updated_at: string;
  company_id: string;
}

export const Route = createFileRoute("/_authenticated/integrations")({
  head: () => ({
    meta: [
      { title: "Integrations — LeaveFix" },
      { name: "description", content: "Manage your LeaveFix integrations." },
    ],
  }),
  component: Integrations,
});

function Integrations() {
  const router = useRouter();
  const [integrations, setIntegrations] = useState<IntegrationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [company, setCompany] = useState<any>(null);
  const [modalIntegration, setModalIntegration] = useState<string | null>(null);
  const [modalIntegrationId, setModalIntegrationId] = useState<string | null>(null);
  const [showSnippetModal, setShowSnippetModal] = useState(false);
  const [snippetContent, setSnippetContent] = useState<string>("");
  const [connectingIntegration, setConnectingIntegration] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    loadIntegrations();
    
    // Check if we just returned from OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('integration') === 'stripe' && urlParams.get('status') === 'connected') {
      // Refresh integrations after OAuth completion
      setTimeout(() => loadIntegrations(), 1000);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const loadIntegrations = async (): Promise<IntegrationData[] | null> => {
    setLoading(true);
    try {
      const { data: profile } = await supabase.auth.getUser();
      if (!profile?.user?.id) {
        console.error("No user found");
        return null;
      }

      // Get company_id from profiles table (similar to setup wizard)
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("company_id")
        .eq("id", profile.user.id)
        .single();

      if (profileError || !profileData?.company_id) {
        console.error("No company_id found in profile:", profileError);
        setLoading(false);
        return null;
      }

      const companyId = profileData.company_id;
      setCompanyId(companyId);

      // Load company data
      const { data: company, error: companyError } = await supabase
        .from("companies")
        .select("*")
        .eq("id", companyId)
        .single();

      if (companyError) {
        console.error("Failed to load company:", companyError);
        setLoading(false);
        return null;
      }

      setCompany(company);

      // Load per-type integration rows to check for real received events
      const { data: integrationRows } = await supabase
        .from("integrations")
        .select("integration_type, last_event_at, status")
        .eq("company_id", companyId);

      const rowByType: Record<string, { last_event_at: string | null; status: string }> = {};
      (integrationRows || []).forEach((row: any) => {
        rowByType[row.integration_type] = row;
      });

      // Determine integration status from real event data:
      // - not_connected: setup was never completed for this type
      // - waiting_for_verification: setup done, but no event received yet
      // - listening_for_events: setup done AND a real event was received
      const isBothSetup = company.integration_config?.useWidgetAlso === true;
      const integrationTypes = ['javascript', 'webhook'];
      const integrationList: IntegrationData[] = integrationTypes.map((type) => {
        const row = rowByType[type];
        // Configured if an integrations row exists (Start Verification or a
        // received event on this channel) or setup was completed for this type
        const isConfigured = Boolean(row) || (company.setup_completed && company.integration_type === type);
        // Verification must come from THIS channel: per-type last_event_at or
        // a connected status on its own integrations row. companies.last_event_at
        // is channel-agnostic, so it is only a legacy fallback for the single
        // configured channel — never for "both" setups or the other channel.
        const canUseCompanyFallback = !row
          && company.integration_type === type
          && !(isBothSetup && type === "webhook");
        const hasEvent = row
          ? (Boolean(row.last_event_at) || row.status === "connected")
          : (isConfigured && canUseCompanyFallback && Boolean(company.last_event_at));
        const status = !isConfigured
          ? "not_connected"
          : hasEvent
            ? "listening_for_events"
            : "waiting_for_verification";
        
        return {
          id: `${type}-${companyId}`, // Generate a virtual ID
          integration_type: type as "javascript" | "webhook",
          status: status as IntegrationData["status"],
          config: company,
          connected_at: company.created_at,
          last_event_at: row?.last_event_at || company.last_event_at || null,
          last_error: null,
          created_at: company.created_at,
          updated_at: company.updated_at,
          company_id: companyId,
        };
      });

      setIntegrations(integrationList);
      return integrationList;
    } catch (error) {
      console.error("Error loading integrations:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getIntegrationIcon = (type: string) => {
    switch (type) {
      case "javascript": return <Zap className="h-4 w-4" />;
      case "webhook": return <Webhook className="h-4 w-4" />;
      default: return <Code className="h-4 w-4" />;
    }
  };

  const getIntegrationName = (type: string) => {
    switch (type) {
      case "javascript": return "JavaScript Widget";
      case "webhook": return "Webhooks";
      default: return type;
    }
  };

  const getIntegrationDescription = (type: string) => {
    switch (type) {
      case "javascript": return "Track button clicks on your website";
      case "webhook": return "Receive events from billing platforms";
      default: return "";
    }
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case "connected":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <Check className="h-3 w-3 mr-1" />
            Connected
          </span>
        );
      case "listening_for_events":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <Check className="h-3 w-3 mr-1" />
            Listening for events
          </span>
        );
      case "waiting_for_verification":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
            <RefreshCw className="h-3 w-3 mr-1" />
            Waiting for first event
          </span>
        );
      case "not_connected":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
            Not Connected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
            {status}
          </span>
        );
    }
  };

  const handleDisconnect = async (integrationId: string, type: string) => {
    if (!confirm("Are you sure you want to disconnect this integration?")) {
      return;
    }

    try {
      // Update companies table to mark as not set up
      const { error } = await supabase
        .from("companies")
        .update({
          setup_completed: false,
          integration_type: null,
        })
        .eq("id", companyId);

      if (error) {
        toast.error("Failed to disconnect integration");
        console.error(error);
      } else {
        toast.success("Integration disconnected successfully");
        loadIntegrations();
      }
    } catch (error) {
      console.error("Error disconnecting integration:", error);
      toast.error("Failed to disconnect integration");
    }
  };

  const handleReconnect = async (integrationId: string, type: string) => {
    // Redirect to setup wizard for reconnection
    router.push("/setup-wizard");
  };

  const handleConnect = (type: string) => {
    // Set the connecting integration and show snippet modal
    setConnectingIntegration(type);
    const integration = { integration_type: type, company_id: company?.id || '', config: {} } as IntegrationData;
    handleViewSnippet(integration);
  };

  const handleStartVerification = async (type: string) => {
    if (!companyId) return;

    setVerifying(true);
    try {
      // Update companies table to mark integration type and setup completed
      const { error } = await supabase
        .from("companies")
        .update({
          integration_type: type,
          setup_completed: true,
        })
        .eq("id", companyId);

      if (error) throw error;

      // Reset the per-type event marker so verification requires a fresh event
      await supabase
        .from("integrations")
        .upsert({
          company_id: companyId,
          integration_type: type,
          status: "pending",
          integration_status: "waiting_for_verification",
          last_event_at: null,
        }, {
          onConflict: "company_id,integration_type",
        });

      toast.success("Verification started. We're waiting for your first event.");
      loadIntegrations();
      setShowSnippetModal(false);
      setConnectingIntegration(null);
    } catch (error) {
      console.error("Error starting verification:", error);
      toast.error("Failed to configure integration");
    } finally {
      setVerifying(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!companyId) return;

    setCheckingStatus(true);
    try {
      // Reload and check whether a real event has actually been received
      const list = await loadIntegrations();
      const targetType = connectingIntegration || company?.integration_type;
      const target = list?.find((i) => i.integration_type === targetType);

      if (target?.status === "listening_for_events" || target?.status === "connected") {
        toast.success("Connected! We're receiving events from your integration.");
      } else if (target?.status === "waiting_for_verification") {
        toast.message("No events received yet. Make sure the snippet is live on your website, trigger an action (e.g. click Log Out), then check again.");
      } else {
        toast.message("Integration is not set up yet. Install the snippet, then click 'Start Verification'.");
      }
    } catch (error) {
      console.error("Error checking status:", error);
      toast.error("Failed to check status");
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleViewSnippet = (integration: IntegrationData) => {
    if (integration.integration_type === "javascript") {
      const companyId = integration.company_id;
      const snippet = `<!-- LeaveFix Widget Script -->
<script src="${getWidgetScriptUrl(companyId)}"></script>

<script>
  // LeaveFix exit tracking — delegated click listener works on static
  // sites and SPAs (React/Vue/Next). track() queues until widget loads.
  document.addEventListener('click', function(e) {
    if (!window.leaveesy || !window.leaveesy.track) return;
    var btn = e.target && e.target.closest ? e.target.closest('button, a, [role="button"]') : null;
    if (!btn) return;
    var buttonText = (btn.textContent || '').trim().toLowerCase();
    var eventMap = {
      'sign out': 'SignOut', 'log out': 'SignOut', 'logout': 'SignOut',
      'delete account': 'DeleteAccount', 'remove account': 'DeleteAccount', 'close account': 'DeleteAccount',
      'cancel subscription': 'CancelSubscription', 'cancel plan': 'CancelSubscription', 'cancel account': 'CancelSubscription'
    };
    var eventType = eventMap[buttonText];
    if (eventType) {
      window.leaveesy.track(eventType, { action: 'process_started' });
    }
  });
</script>`;
      setSnippetContent(snippet);
    } else if (integration.integration_type === "webhook") {
      const webhookUrl = getWebhookUrl(integration.company_id);
      const snippet = `Webhook URL: ${webhookUrl}

Add this webhook URL to your billing platform's webhook settings.
Select cancellation events to send to this endpoint.

Example webhook payload:
{
  "type": "customer.subscription.deleted",
  "data": {
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "url": "https://your-website.com"
  }
}`;
      setSnippetContent(snippet);
    }
    setShowSnippetModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const availableIntegrations = [
    { id: "javascript", name: "JavaScript Widget", icon: Zap, description: "Track button clicks on your website" },
    { id: "webhook", name: "Webhooks", icon: Webhook, description: "Receive events from billing platforms" },
  ];

  const connectedIntegrations = integrations.filter(i => i.status === "connected" || i.status === "listening_for_events" || i.status === "waiting_for_verification");
  const disconnectedIntegrations = integrations.filter(i => i.status === "not_connected");

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 md:px-6 md:py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Integrations</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your connected platforms and services
        </p>
      </div>

      {connectedIntegrations.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-medium mb-4">Connected</h2>
          <div className="space-y-2">
            {connectedIntegrations.map((integration) => (
              <Card key={integration.id} className="card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center">
                        {getIntegrationIcon(integration.integration_type)}
                      </div>
                      <div>
                        <h3 className="font-medium text-sm">{getIntegrationName(integration.integration_type)}</h3>
                        <p className="text-xs text-muted-foreground">{getIntegrationDescription(integration.integration_type)}</p>
                        {integration.config?.eventTypes && integration.config.eventTypes.length > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Tracking: {integration.config.eventTypes.map((t: string) => t.replace('_', ' ')).join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusChip(integration.status)}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleViewSnippet(integration)}
                      >
                        <Settings className="h-4 w-4 text-muted-foreground" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleDisconnect(integration.id, integration.integration_type)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {company?.company_name && (
        <div className="mb-8">
          <p className="text-xs text-muted-foreground">
            These integrations are configured for <span className="font-medium">{company.company_name}</span> only
          </p>
        </div>
      )}

      {disconnectedIntegrations.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-medium mb-4">Available</h2>
          <div className="space-y-2">
            {disconnectedIntegrations.map((integration) => (
              <Card key={integration.id} className="card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center">
                        {getIntegrationIcon(integration.integration_type)}
                      </div>
                      <div>
                        <h3 className="font-medium text-sm">{getIntegrationName(integration.integration_type)}</h3>
                        <p className="text-xs text-muted-foreground">{getIntegrationDescription(integration.integration_type)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusChip(integration.status)}
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8"
                        asChild
                      >
                        <Link
                          to="/setup-wizard"
                          onClick={() => {
                            // Store the integration type to configure
                            sessionStorage.setItem('configureIntegration', integration.integration_type);
                          }}
                        >
                          Configure
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Show available integrations that aren't connected */}
      {availableIntegrations
        .filter(available => !integrations.some(i => i.integration_type === available.id))
        .map((available) => (
          <Card key={available.id} className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center">
                    <available.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">{available.name}</h3>
                    <p className="text-xs text-muted-foreground">{available.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                    Not Connected
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8"
                    asChild
                  >
                    <Link
                      to="/setup-wizard"
                      onClick={() => {
                        sessionStorage.setItem('configureIntegration', available.id);
                      }}
                    >
                      Connect
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

      <IntegrationModals
        integrationType={modalIntegration}
        integrationId={modalIntegrationId}
        onClose={() => {
          setModalIntegration(null);
          setModalIntegrationId(null);
        }}
      />

      {/* Snippet Modal */}
      {showSnippetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-semibold">Integration Setup</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowSnippetModal(false);
                  setConnectingIntegration(null);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh] space-y-4">
              {connectingIntegration === "javascript" && (
                <div className="space-y-3">
                  <h4 className="font-medium">JavaScript Widget Setup Steps:</h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                    <li>Copy the snippet below</li>
                    <li>Paste it in your website's <code className="bg-muted px-1 rounded">&lt;head&gt;</code> section</li>
                    <li>Make sure your sign out button has text like "Sign Out", "Log Out", or "Delete Account"</li>
                    <li>Click "Start Verification" below after adding the snippet</li>
                    <li>Test by clicking your sign out button on your website</li>
                    <li>Click "Check Status" to verify the connection</li>
                  </ol>
                </div>
              )}
              {connectingIntegration === "webhook" && (
                <div className="space-y-3">
                  <h4 className="font-medium">Webhook Setup Steps:</h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                    <li>Copy the webhook URL below</li>
                    <li>Add it to your billing platform's webhook settings</li>
                    <li>Select cancellation events to send to this endpoint</li>
                    <li>Click "Start Verification" below after configuring</li>
                    <li>Trigger a test cancellation event</li>
                    <li>Click "Check Status" to verify the connection</li>
                  </ol>
                </div>
              )}
              <div>
                <pre className="bg-muted p-4 rounded-lg text-sm font-mono whitespace-pre-wrap break-all">
                  {snippetContent}
                </pre>
              </div>
            </div>
            <div className="p-4 border-t space-y-2">
              <Button
                onClick={() => {
                  navigator.clipboard.writeText(snippetContent);
                  toast.success("Snippet copied to clipboard");
                }}
                className="w-full"
                variant="outline"
              >
                Copy Snippet
              </Button>
              {connectingIntegration && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleStartVerification(connectingIntegration)}
                    disabled={verifying}
                    className="flex-1"
                  >
                    {verifying ? "Starting..." : "Start Verification"}
                  </Button>
                  <Button
                    onClick={handleCheckStatus}
                    variant="outline"
                    className="flex-1"
                    disabled={checkingStatus}
                  >
                    {checkingStatus ? "Checking..." : "Check Status"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
