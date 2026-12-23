import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Save, Upload } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/workspace")({
  head: () => ({
    meta: [
      { title: "Workspace — LeaveFix" },
      { name: "description", content: "Customize your workspace branding and templates." },
    ],
  }),
  component: Workspace,
});

function readableOnColor(hex: string): string {
  const m = hex.replace("#", "");
  const r = parseInt(m.substring(0, 2), 16) / 255;
  const g = parseInt(m.substring(2, 4), 16) / 255;
  const b = parseInt(m.substring(4, 6), 16) / 255;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return lum > 0.6 ? "#111827" : "#ffffff";
}

function Workspace() {
  const { company } = useAuth();
  console.log("Workspace component mounted, company:", company);
  
  const [brandColor, setBrandColor] = useState("#2563eb");
  const [logo, setLogo] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [companyName, setCompanyName] = useState(company?.company_name || "");
  
  // Ensure company name is always synced with the loaded company data
  useEffect(() => {
    if (company?.company_name) {
      setCompanyName(company.company_name);
    }
  }, [company?.company_name]);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pre-Form Customization State
  const [preFormStyle, setPreFormStyle] = useState("professional");
  const [preFormTitle, setPreFormTitle] = useState("We're sorry to see you go");
  const [preFormDescription, setPreFormDescription] = useState("Help us improve by sharing your feedback");
  const [backgroundStyle, setBackgroundStyle] = useState("gradient");
  const [buttonColor, setButtonColor] = useState(brandColor);
  const [buttonTextColor, setButtonTextColor] = useState("#ffffff");
  const [textColor, setTextColor] = useState("#000000");
  const [solidBackgroundColor, setSolidBackgroundColor] = useState("");
  const [requireName, setRequireName] = useState(true);
  const [requireEmail, setRequireEmail] = useState(true);
  const [showNameField, setShowNameField] = useState(true);
  const [showEmailField, setShowEmailField] = useState(true);

  // Interview Page Customization State
  const [interviewAccent, setInterviewAccent] = useState("#2563eb");
  const [interviewBgStyle, setInterviewBgStyle] = useState("light");
  const [interviewBubbleColor, setInterviewBubbleColor] = useState("#1f2937");
  const [previewTab, setPreviewTab] = useState<"preform" | "interview">("preform");

  // Derived interview preview styles (mirror interview.$sessionId.tsx)
  const ivIsDark = interviewBgStyle === "dark";
  const ivBubbleText = readableOnColor(interviewBubbleColor);
  const ivPageBg = ivIsDark ? "#171717" : "#ffffff";
  const ivPageStyle: CSSProperties =
    interviewBgStyle === "tint"
      ? {
          background: `linear-gradient(160deg, ${interviewAccent}26 0%, #ffffff 55%, ${interviewAccent}1f 100%)`,
        }
      : { backgroundColor: ivPageBg };
  const ivText = ivIsDark ? "#f5f5f5" : "#171717";
  const ivMuted = ivIsDark ? "#a3a3a3" : "#737373";
  const ivCardBg = ivIsDark ? "#262626" : "#ffffff";
  const ivBorder = ivIsDark ? "#404040" : "#e5e5e5";

  console.log("Background style state:", backgroundStyle);

  // Load existing company pre-form settings
  useEffect(() => {
    if (company?.id) {
      const loadCompanySettings = async () => {
        let { data, error } = await supabase
          .from("companies")
          .select("pre_form_style, pre_form_title, pre_form_description, brand_color, company_logo, company_name, background_style, button_color, button_text_color, text_color, solid_background_color, require_name, require_email, show_name_field, show_email_field, interview_accent_color, interview_bg_style, interview_bubble_color")
          .eq("id", company.id)
          .single();

        // Fallback if interview customization migration hasn't been applied yet
        if (error) {
          const fallback = await supabase
            .from("companies")
            .select("pre_form_style, pre_form_title, pre_form_description, brand_color, company_logo, company_name, background_style, button_color, button_text_color, text_color, solid_background_color, require_name, require_email, show_name_field, show_email_field")
            .eq("id", company.id)
            .single();
          data = fallback.data;
        }

        if (data) {
          if (data.pre_form_style) setPreFormStyle(data.pre_form_style);
          if (data.pre_form_title) setPreFormTitle(data.pre_form_title);
          if (data.pre_form_description) setPreFormDescription(data.pre_form_description);
          if (data.brand_color) setBrandColor(data.brand_color);
          if (data.company_logo) setLogo(data.company_logo);
          if (data.company_name) setCompanyName(data.company_name);
          if (data.background_style) setBackgroundStyle(data.background_style);
          if (data.button_color) setButtonColor(data.button_color);
          if (data.button_text_color) setButtonTextColor(data.button_text_color);
          if (data.text_color) setTextColor(data.text_color);
          if (data.solid_background_color) setSolidBackgroundColor(data.solid_background_color);
          if (data.require_name !== undefined) setRequireName(data.require_name);
          if (data.require_email !== undefined) setRequireEmail(data.require_email);
          if (data.show_name_field !== undefined) setShowNameField(data.show_name_field);
          if (data.show_email_field !== undefined) setShowEmailField(data.show_email_field);
          if (data.interview_accent_color) setInterviewAccent(data.interview_accent_color);
          if (data.interview_bg_style) setInterviewBgStyle(data.interview_bg_style);
          if (data.interview_bubble_color) setInterviewBubbleColor(data.interview_bubble_color);
        }
      };
      loadCompanySettings();
    }
  }, [company?.id]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!company?.id) return;

    setSaving(true);
    try {
      console.log("Saving branding for company:", company.id);
      console.log("Company name:", companyName);
      console.log("Brand color:", brandColor);
      console.log("Logo file:", logoFile);
      console.log("Current logo URL:", logo);

      let logoUrl = logo;

      if (logoFile) {
        const fileExt = logoFile.name.split('.').pop();
        const fileName = `${company.id}-${Date.now()}.${fileExt}`;
        console.log("Uploading logo:", fileName);
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('company-logos')
          .upload(fileName, logoFile);

        if (uploadError) {
          console.error("Logo upload error:", uploadError);
          throw uploadError;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('company-logos')
          .getPublicUrl(fileName);

        logoUrl = publicUrl;
        console.log("Logo uploaded successfully:", logoUrl);
      }

      console.log("Updating company record...");
      const baseUpdate = {
        brand_color: brandColor,
        company_logo: logoUrl,
        company_name: companyName,
        pre_form_style: preFormStyle,
        pre_form_title: preFormTitle,
        pre_form_description: preFormDescription,
        background_style: backgroundStyle,
        button_color: buttonColor,
        button_text_color: buttonTextColor,
        text_color: textColor,
      };
      const interviewUpdate = {
        interview_accent_color: interviewAccent,
        interview_bg_style: interviewBgStyle,
        interview_bubble_color: interviewBubbleColor,
      };

      let { error } = await (supabase as any)
        .from("companies")
        .update({ ...baseUpdate, ...interviewUpdate })
        .eq("id", company.id);

      // Retry without interview columns if migration hasn't been applied yet
      if (error) {
        const retry = await (supabase as any)
          .from("companies")
          .update(baseUpdate)
          .eq("id", company.id);
        error = retry.error;
        if (!error) {
          toast.warning("Saved, but interview page settings need the database migration to be applied.");
        }
      }

      if (error) {
        console.error("Database update error:", error);
        throw error;
      }

      console.log("Settings saved successfully");
      toast.success("Settings saved successfully");
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Failed to save settings. Check console for details.");
    } finally {
      setSaving(false);
    }
  };

  const preFormTemplates = [
    {
      id: "professional",
      name: "Professional",
      description: "Enterprise-grade design",
      preview: "Clean, structured layout with standard spacing and typography",
    },
    {
      id: "casual",
      name: "Casual",
      description: "Friendly and approachable",
      preview: "Rounded corners, larger elements, softer feel",
    },
    {
      id: "minimal",
      name: "Minimal",
      description: "Clean and distraction-free",
      preview: "Minimal borders, centered content, essential elements only",
    },
  ];

  return (
    <div className="w-full h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Workspace</h1>
            <p className="text-gray-500 text-sm mt-1">Customize your brand and interview experience</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSave} disabled={saving} className="h-10 px-6">
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content - Split Screen */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left - Settings */}
        <div className="w-1/2 overflow-y-auto bg-white border-r border-gray-200">
          <div className="p-6 space-y-8">
            {/* Brand Section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                Brand
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                  <Input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Your company name"
                    className="h-10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Brand Color</label>
                  <div className="flex gap-2">
                    <div
                      className="w-10 h-10 rounded-lg border-2 border-gray-200 cursor-pointer overflow-hidden"
                      onClick={() => document.getElementById('brand-color-picker')?.click()}
                      style={{ backgroundColor: brandColor }}
                    />
                    <Input
                      id="brand-color-picker"
                      type="color"
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      className="w-14 h-10 p-1 hidden"
                    />
                    <Input
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      placeholder="#2563eb"
                      className="flex-1 h-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload
                    </Button>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      ref={fileInputRef}
                      className="hidden"
                    />
                    {(logoPreview || logo) && (
                      <div className="h-10 w-10 rounded-lg border overflow-hidden bg-gray-50 flex items-center justify-center">
                        <img
                          src={logoPreview || logo}
                          alt="Logo preview"
                          className="h-full w-full object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Form Style Section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                Form Style
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {preFormTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => setPreFormStyle(template.id)}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      preFormStyle === template.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="font-semibold text-sm mb-1">{template.name}</div>
                    <div className="text-xs text-gray-500">{template.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Content Section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                Content
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <Input
                    value={preFormTitle}
                    onChange={(e) => setPreFormTitle(e.target.value)}
                    placeholder="We're sorry to see you go"
                    className="h-10"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <Input
                    value={preFormDescription}
                    onChange={(e) => setPreFormDescription(e.target.value)}
                    placeholder="Help us improve by sharing your feedback"
                    className="h-10"
                  />
                </div>
              </div>
            </div>

            {/* Background Section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                Background
              </h2>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { id: "gradient", name: "Gradient" },
                  { id: "mesh", name: "Mesh" },
                  { id: "aurora", name: "Aurora" },
                  { id: "dots", name: "Dots" },
                  { id: "layers", name: "Layers" },
                ].map((effect) => (
                  <button
                    key={effect.id}
                    onClick={() => setBackgroundStyle(effect.id)}
                    className={`p-2 rounded-lg border-2 text-center text-xs font-medium transition-all ${
                      backgroundStyle === effect.id
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    {effect.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors Section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                Colors
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Button</label>
                    <div className="flex gap-2">
                      <div
                        className="w-8 h-9 rounded-lg border-2 border-gray-200 cursor-pointer"
                        onClick={() => document.getElementById('button-color-picker')?.click()}
                        style={{ backgroundColor: buttonColor }}
                      />
                      <Input
                        id="button-color-picker"
                        type="color"
                        value={buttonColor}
                        onChange={(e) => setButtonColor(e.target.value)}
                        className="w-12 h-9 p-1 hidden"
                      />
                      <Input
                        value={buttonColor}
                        onChange={(e) => setButtonColor(e.target.value)}
                        className="flex-1 h-9 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Button Text</label>
                    <div className="flex gap-2">
                      <div
                        className="w-8 h-9 rounded-lg border-2 border-gray-200 cursor-pointer"
                        onClick={() => document.getElementById('button-text-color-picker')?.click()}
                        style={{ backgroundColor: buttonTextColor }}
                      />
                      <Input
                        id="button-text-color-picker"
                        type="color"
                        value={buttonTextColor}
                        onChange={(e) => setButtonTextColor(e.target.value)}
                        className="w-12 h-9 p-1 hidden"
                      />
                      <Input
                        value={buttonTextColor}
                        onChange={(e) => setButtonTextColor(e.target.value)}
                        className="flex-1 h-9 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Text</label>
                    <div className="flex gap-2">
                      <div
                        className="w-8 h-9 rounded-lg border-2 border-gray-200 cursor-pointer"
                        onClick={() => document.getElementById('text-color-picker')?.click()}
                        style={{ backgroundColor: textColor }}
                      />
                      <Input
                        id="text-color-picker"
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-12 h-9 p-1 hidden"
                      />
                      <Input
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="flex-1 h-9 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interview Page Section */}
            <div className="border-t border-gray-200 pt-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <div className="w-1 h-5 bg-emerald-500 rounded-full" />
                Interview Page
              </h2>
              <p className="text-sm text-gray-500 mb-4">Customize the exit interview conversation page your customers see.</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color (send button & avatar)</label>
                  <div className="flex gap-2">
                    <div
                      className="w-10 h-10 rounded-lg border-2 border-gray-300 cursor-pointer overflow-hidden shrink-0"
                      style={{ backgroundColor: interviewAccent }}
                      onClick={() => document.getElementById("interview-accent-picker")?.click()}
                    />
                    <input
                      type="color"
                      id="interview-accent-picker"
                      value={interviewAccent}
                      onChange={(e) => setInterviewAccent(e.target.value)}
                      className="absolute opacity-0 w-0 h-0"
                    />
                    <Input
                      value={interviewAccent}
                      onChange={(e) => setInterviewAccent(e.target.value)}
                      placeholder="#2563eb"
                      className="flex-1 h-9 text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Page Background</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "light", label: "Light", desc: "Clean white" },
                      { id: "dark", label: "Dark", desc: "Easy on eyes" },
                      { id: "tint", label: "Brand Tint", desc: "Your accent" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setInterviewBgStyle(opt.id)}
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          interviewBgStyle === opt.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="text-sm font-medium text-gray-900">{opt.label}</div>
                        <div className="text-xs text-gray-500">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Message Bubble Color</label>
                  <div className="flex gap-2">
                    <div
                      className="w-10 h-10 rounded-lg border-2 border-gray-300 cursor-pointer overflow-hidden shrink-0"
                      style={{ backgroundColor: interviewBubbleColor }}
                      onClick={() => document.getElementById("interview-bubble-picker")?.click()}
                    />
                    <input
                      type="color"
                      id="interview-bubble-picker"
                      value={interviewBubbleColor}
                      onChange={(e) => setInterviewBubbleColor(e.target.value)}
                      className="absolute opacity-0 w-0 h-0"
                    />
                    <Input
                      value={interviewBubbleColor}
                      onChange={(e) => setInterviewBubbleColor(e.target.value)}
                      placeholder="#1f2937"
                      className="flex-1 h-9 text-sm font-mono"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Text color on your bubble adjusts automatically.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right - Live Preview */}
        <div className="w-1/2 bg-gray-900 flex flex-col items-center justify-center p-8">
          {/* Preview Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setPreviewTab("preform")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                previewTab === "preform"
                  ? "bg-white text-gray-900"
                  : "bg-gray-800 text-gray-400 hover:text-gray-200"
              }`}
            >
              Pre-Form
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab("interview")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                previewTab === "interview"
                  ? "bg-white text-gray-900"
                  : "bg-gray-800 text-gray-400 hover:text-gray-200"
              }`}
            >
              Interview
            </button>
          </div>

          {previewTab === "interview" ? (
          <div
            className="w-full max-w-md rounded-2xl overflow-hidden border shadow-2xl flex flex-col"
            style={{ ...ivPageStyle, borderColor: ivBorder }}
          >
            {/* Chat header */}
            <div
              className="flex items-center gap-3 px-4 py-3 border-b"
              style={{ borderColor: ivBorder, backgroundColor: ivCardBg }}
            >
              {(logoPreview || logo) ? (
                <img src={logoPreview || logo} alt="Logo" className="h-7 w-7 object-contain rounded" />
              ) : (
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: interviewAccent }}
                >
                  {(companyName || "C").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate" style={{ color: ivText }}>
                  {companyName || "Your Company"}
                </div>
                <div className="text-[10px]" style={{ color: ivMuted }}>
                  Confidential conversation
                </div>
              </div>
              <div
                className="ml-auto flex items-center gap-1.5 text-[10px] font-medium"
                style={{ color: ivMuted }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: interviewAccent }} />
                Exit interview
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 space-y-4 min-h-[230px]">
              {/* Assistant message */}
              <div className="flex gap-2.5">
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 mt-0.5"
                  style={{ backgroundColor: interviewAccent }}
                >
                  {(companyName || "C").charAt(0).toUpperCase()}
                </div>
                <div className="rounded-2xl rounded-tl-sm px-3.5 py-2.5 max-w-[85%]" style={{ backgroundColor: ivCardBg, border: `1px solid ${ivBorder}` }}>
                  <div className="text-[10px] font-semibold mb-0.5" style={{ color: interviewAccent }}>
                    {companyName || "Assistant"}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: ivText }}>
                    We're sorry to see you go. What made you decide to leave?
                  </p>
                </div>
              </div>

              {/* User message */}
              <div className="flex justify-end">
                <div
                  className="rounded-2xl rounded-tr-sm px-3.5 py-2.5 max-w-[85%]"
                  style={{ backgroundColor: interviewBubbleColor, color: ivBubbleText }}
                >
                  <p className="text-xs leading-relaxed">
                    The pricing was too high for what we needed.
                  </p>
                </div>
              </div>

              {/* Typing indicator */}
              <div className="flex gap-2.5">
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: interviewAccent }}
                >
                  {(companyName || "C").charAt(0).toUpperCase()}
                </div>
                <div
                  className="rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1"
                  style={{ backgroundColor: ivCardBg, border: `1px solid ${ivBorder}` }}
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full animate-bounce"
                      style={{ backgroundColor: ivMuted, animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Input bar */}
            <div className="p-3 border-t" style={{ borderColor: ivBorder, backgroundColor: ivCardBg }}>
              <div
                className="flex items-center gap-2 rounded-full border px-4 py-2"
                style={{ borderColor: ivBorder, backgroundColor: ivPageBg }}
              >
                <span className="flex-1 text-xs" style={{ color: ivMuted }}>
                  Type your response...
                </span>
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: interviewAccent }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          ) : (
          <div
            className="w-full max-w-md rounded-2xl overflow-hidden relative border border-gray-700 shadow-2xl"
            style={{ backgroundColor: solidBackgroundColor || (backgroundStyle === "none" ? "transparent" : "white") }}
          >
            {/* Background effect */}
            {backgroundStyle === "mesh" && (
              <div
                className="absolute inset-0 opacity-40 pointer-events-none"
                style={{
                  background: `
                    radial-gradient(at 40% 20%, ${brandColor} 0px, transparent 50%),
                    radial-gradient(at 80% 0%, ${brandColor} 0px, transparent 50%),
                    radial-gradient(at 0% 50%, ${brandColor} 0px, transparent 50%),
                    radial-gradient(at 80% 50%, ${brandColor} 0px, transparent 50%),
                    radial-gradient(at 0% 100%, ${brandColor} 0px, transparent 50%),
                    radial-gradient(at 80% 100%, ${brandColor} 0px, transparent 50%)
                  `
                }}
              />
            )}
            {backgroundStyle === "aurora" && (
              <div
                className="absolute inset-0 opacity-30 pointer-events-none"
                style={{
                  background: `
                    linear-gradient(135deg, ${brandColor} 0%, transparent 50%),
                    linear-gradient(225deg, ${brandColor} 0%, transparent 50%),
                    linear-gradient(45deg, ${brandColor} 0%, transparent 50%)
                  `
                }}
              />
            )}
            {backgroundStyle === "dots" && (
              <div
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  backgroundImage: `radial-gradient(circle, ${brandColor} 2px, transparent 2px)`,
                  backgroundSize: '30px 30px'
                }}
              />
            )}
            {backgroundStyle === "layers" && (
              <>
                <div
                  className="absolute inset-0 opacity-25 pointer-events-none"
                  style={{
                    background: `linear-gradient(180deg, ${brandColor} 0%, transparent 100%)`
                  }}
                />
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    background: `linear-gradient(180deg, transparent 0%, ${brandColor} 100%)`
                  }}
                />
              </>
            )}
            {backgroundStyle === "gradient" && (
              <div
                className="absolute inset-0 opacity-30 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 20% 20%, ${brandColor} 0%, transparent 50%), radial-gradient(circle at 80% 80%, ${brandColor} 0%, transparent 50%)`
                }}
              />
            )}

            {/* Logo and Company Name */}
            {(logoPreview || logo || companyName) && (
              <div className={`absolute top-6 left-6 flex items-center gap-3 z-20 ${
                preFormStyle === "minimal" ? "hidden" : ""
              }`}>
                {(logoPreview || logo) && (
                  <img src={logoPreview || logo} alt="Logo" className="h-8 w-8 object-contain flex-shrink-0 rounded-lg" />
                )}
                {companyName && (
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold" style={{ color: textColor }}>
                      {companyName}
                    </span>
                    <span className="text-[10px] text-gray-500">Exit Interview</span>
                  </div>
                )}
              </div>
            )}

            <div className={`p-6 pt-20 space-y-5 relative z-10 ${
              preFormStyle === "minimal" ? "text-center" : ""
            }`} style={{ color: textColor }}>
              <div className={`space-y-1 ${
                preFormStyle === "minimal" ? "text-center" : ""
              }`}>
                <h3 className={`${
                  preFormStyle === "casual" ? "text-xl font-semibold" :
                  preFormStyle === "minimal" ? "text-lg font-medium" : "text-xl font-bold"
                } tracking-tight`} style={{ color: textColor }}>
                  {preFormTitle}
                </h3>
                <p className={`${
                  preFormStyle === "casual" ? "text-sm" :
                  preFormStyle === "minimal" ? "text-xs" : "text-sm"
                }`} style={{ color: textColor, opacity: 0.8 }}>
                  {preFormDescription}
                </p>
              </div>

              {/* Form Fields */}
              <div className="space-y-3">
                {showNameField && (
                  <div className="space-y-1">
                    <Label className="text-xs font-medium" style={{ color: textColor }}>
                      Your name{requireName ? " *" : " (optional)"}
                    </Label>
                    <Input 
                      placeholder="John Doe"
                      disabled
                      className={preFormStyle === "minimal" ? "border-b rounded-none px-0 h-9" : "h-9"}
                    />
                  </div>
                )}
                {showEmailField && (
                  <div className="space-y-1">
                    <Label className="text-xs font-medium" style={{ color: textColor }}>
                      Your email{requireEmail ? " *" : " (optional)"}
                    </Label>
                    <Input 
                      type="email"
                      placeholder="john@example.com"
                      disabled
                      className={preFormStyle === "minimal" ? "border-b rounded-none px-0 h-9" : "h-9"}
                    />
                  </div>
                )}
              </div>

              <div className="pt-1">
                <button
                  className={`w-full py-3 px-5 rounded-lg font-semibold transition-all ${
                    preFormStyle === "casual" ? "rounded-xl" :
                    preFormStyle === "minimal" ? "rounded-md" : "rounded-lg"
                  }`}
                  style={{ backgroundColor: buttonColor, color: buttonTextColor }}
                >
                  Start Conversation
                </button>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}

