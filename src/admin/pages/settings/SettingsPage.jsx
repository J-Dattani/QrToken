
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

import {
  getAdminSettings,
  updateAdminSettings,
} from "../../api/settingsApi";

const COLORS = {
  paper: "#FFFFFF",
  background: "#F7F3ED",
  text: "#2D1F18",
  muted: "#887767",
  border: "#E9DCCF",
  gold: "#E6A23C",
  brown: "#765239",
  green: "#087F70",
};

function mapApiSettings(data) {
  return {
    transactionFee: String(data.platformFeePercent ?? 0),
    freeOrderCap: String(data.orderCapFree ?? 0),
    starterOrderCap: String(data.orderCapStarter ?? 0),
    growthOrderCap: String(data.orderCapGrowth ?? 0),
    gstRate: String(data.gstRatePercent ?? 0),
    cgst: String(data.cgstPercent ?? 0),
    sgst: String(data.sgstPercent ?? 0),
    orderReadySla: String(data.slaReadyMinutes ?? 0),
    cashCollectSla: String(data.slaCollectMinutes ?? 0),
    supportEmail: data.supportEmail ?? "",
    maintenanceMode: Boolean(data.maintenanceMode),
    razorpayKeyId: data.razorpayKeyId ?? "",
razorpayWebhookSecret: data.razorpayWebhookSecret ?? "",
announcementBanner: data.announcementBanner ?? "",
  };
}

function SettingsField({
  label,
  value,
  onChange,
  helperText,
  type = "text",
}) {
  return (
    <Box sx={{ mb: 2.8 }}>
      <Typography
        sx={{
          mb: 0.8,
          fontSize: 12,
          fontWeight: 600,
          color: COLORS.text,
        }}
      >
        {label}
      </Typography>

      <TextField
        fullWidth
        size="small"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{
          htmlInput: {
            min: type === "number" ? 0 : undefined,
          },
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            height: 43,
            bgcolor: "#FFFFFF",
            borderRadius: "11px",
            fontSize: 13,
            "& fieldset": {
              borderColor: COLORS.border,
            },
            "&:hover fieldset": {
              borderColor: "#C8B49E",
            },
            "&.Mui-focused fieldset": {
              borderColor: COLORS.brown,
            },
          },
        }}
      />

      {helperText && (
        <Typography
          sx={{
            mt: 0.7,
            fontSize: 10.5,
            color: COLORS.muted,
            lineHeight: 1.5,
          }}
        >
          {helperText}
        </Typography>
      )}
    </Box>
  );
}

function SettingsCard({ title, children }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.8, md: 2.5 },
        border: `1px solid ${COLORS.border}`,
        borderRadius: "13px",
        bgcolor: COLORS.paper,
        minWidth: 0,
      }}
    >
      <Typography
        sx={{
          mb: 2.4,
          fontSize: 15,
          fontWeight: 800,
          color: COLORS.text,
        }}
      >
        {title}
      </Typography>

      {children}
    </Paper>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [savedSettings, setSavedSettings] = useState(null);
  const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchSettings() {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminSettings();

        if (!isMounted) return;

        const mappedSettings = mapApiSettings(response);

        setSettings(mappedSettings);
        setSavedSettings(mappedSettings);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load platform settings.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveSettings = async () => {
  try {
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      platformFeePercent: Number(settings.transactionFee),
      orderCapFree: Number(settings.freeOrderCap),
      orderCapStarter: Number(settings.starterOrderCap),
      orderCapGrowth: Number(settings.growthOrderCap),
      slaReadyMinutes: Number(settings.orderReadySla),
      slaCollectMinutes: Number(settings.cashCollectSla),
      razorpayKeyId: settings.razorpayKeyId,
      razorpayWebhookSecret: settings.razorpayWebhookSecret,
      supportEmail: settings.supportEmail,
      maintenanceMode: settings.maintenanceMode,
      gstRatePercent: Number(settings.gstRate),
      cgstPercent: Number(settings.cgst),
      sgstPercent: Number(settings.sgst),
      announcementBanner: settings.announcementBanner,
    };

    const response = await updateAdminSettings(payload);

    const updatedSettings = mapApiSettings(
      response.settings || response
    );

    setSettings(updatedSettings);
    setSavedSettings(updatedSettings);
    setSuccess("Platform settings updated successfully.");
  } catch (err) {
    setError(err.message || "Failed to update platform settings.");
  } finally {
    setSaving(false);
  }
};

  const hasChanges =
    settings &&
    savedSettings &&
    JSON.stringify(settings) !== JSON.stringify(savedSettings);

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: 300,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <CircularProgress size={28} sx={{ color: COLORS.brown }} />
        <Typography sx={{ fontSize: 12, color: COLORS.muted }}>
          Loading platform settings...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ width: "100%" }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!settings) return null;

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        color: COLORS.text,
      }}
    >
      <Box sx={{ mb: 2.5 }}>
        <Typography
          sx={{
            fontSize: { xs: 19, md: 22 },
            fontWeight: 800,
            color: COLORS.text,
            letterSpacing: "-0.5px",
          }}
        >
          Platform Settings
        </Typography>

        <Typography
          sx={{
            mt: 0.4,
            fontSize: 12,
            color: COLORS.muted,
          }}
        >
          Global configuration for QRToken.in
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: 1.8,
          alignItems: "stretch",
        }}
      >
        <SettingsCard title="Billing & Plan Caps">
          <SettingsField
            label="Platform Transaction Fee (%)"
            type="number"
            value={settings.transactionFee}
            onChange={(value) => updateSetting("transactionFee", value)}
            helperText="Platform fee percentage configured on the server."
          />

          <SettingsField
            label="Free Plan — Monthly Order Cap"
            type="number"
            value={settings.freeOrderCap}
            onChange={(value) => updateSetting("freeOrderCap", value)}
          />

          <SettingsField
            label="Starter Plan — Monthly Order Cap"
            type="number"
            value={settings.starterOrderCap}
            onChange={(value) => updateSetting("starterOrderCap", value)}
          />

          <SettingsField
            label="Growth Plan — Monthly Order Cap"
            type="number"
            value={settings.growthOrderCap}
            onChange={(value) => updateSetting("growthOrderCap", value)}
          />
        </SettingsCard>

        <SettingsCard title="GST Configuration">
          <SettingsField
            label="GST Rate (%)"
            type="number"
            value={settings.gstRate}
            onChange={(value) => updateSetting("gstRate", value)}
          />

          <SettingsField
            label="CGST (%)"
            type="number"
            value={settings.cgst}
            onChange={(value) => updateSetting("cgst", value)}
          />

          <SettingsField
            label="SGST (%)"
            type="number"
            value={settings.sgst}
            onChange={(value) => updateSetting("sgst", value)}
          />
        </SettingsCard>

        <SettingsCard title="SLA & Operations">
          <SettingsField
            label="Order Ready SLA (minutes)"
            type="number"
            value={settings.orderReadySla}
            onChange={(value) => updateSetting("orderReadySla", value)}
            helperText="Target time from order received to marked Ready."
          />

          <SettingsField
            label="Cash Collect SLA (minutes)"
            type="number"
            value={settings.cashCollectSla}
            onChange={(value) => updateSetting("cashCollectSla", value)}
          />

          <SettingsField
            label="Support Email"
            type="email"
            value={settings.supportEmail}
            onChange={(value) => updateSetting("supportEmail", value)}
          />

          <SettingsField
  label="Razorpay Key ID"
  value={settings.razorpayKeyId}
  onChange={(value) => updateSetting("razorpayKeyId", value)}
/>

<SettingsField
  label="Razorpay Webhook Secret"
  type="password"
  value={settings.razorpayWebhookSecret}
  onChange={(value) =>
    updateSetting("razorpayWebhookSecret", value)
  }
/>

<SettingsField
  label="Announcement Banner"
  value={settings.announcementBanner}
  onChange={(value) =>
    updateSetting("announcementBanner", value)
  }
/>

          <Box sx={{ mb: 1 }}>
            <Typography
              sx={{
                mb: 0.7,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Maintenance Mode
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Switch
                checked={settings.maintenanceMode}
                onChange={(event) =>
                  updateSetting("maintenanceMode", event.target.checked)
                }
                sx={{
                  ml: -0.7,
                  "& .MuiSwitch-switchBase.Mui-checked": {
                    color: COLORS.gold,
                  },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    bgcolor: COLORS.gold,
                  },
                }}
              />

              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: settings.maintenanceMode
                    ? "#C62828"
                    : COLORS.green,
                }}
              >
                {settings.maintenanceMode
                  ? "Maintenance mode enabled"
                  : "Platform is live ✓"}
              </Typography>
            </Box>
          </Box>
        </SettingsCard>
      </Box>

      <Box
        sx={{
          mt: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: 10.5,
            color: COLORS.muted,
          }}
        >
          Settings loaded from the server. Editing is currently local only.
        </Typography>

        <Typography
          sx={{
            fontSize: 10,
            color: hasChanges ? "#B17A0B" : COLORS.green,
          }}
        >
          {hasChanges ? "Unsaved local changes" : "Settings synced"}
        </Typography>
      </Box>
      {success && (
  <Alert severity="success" sx={{ mt: 2 }}>
    {success}
  </Alert>
)}

{error && (
  <Alert severity="error" sx={{ mt: 2 }}>
    {error}
  </Alert>
)}

<Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
  <Button
    variant="contained"
    onClick={saveSettings}
    disabled={!hasChanges || saving}
    sx={{
      bgcolor: COLORS.brown,
      borderRadius: "9px",
      px: 3,
      py: 1,
      textTransform: "none",
      fontWeight: 700,
      "&:hover": { bgcolor: "#5E402D" },
    }}
  >
    {saving ? "Saving..." : "Save Settings"}
  </Button>
</Box>
    </Box>
  );
}
