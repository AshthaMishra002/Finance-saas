"use client";

import { Loader2 } from "lucide-react";
import { useGetSettings } from "@/features/settings/api/use-get-settings";
import { useCreateSettings } from "@/features/settings/api/use-create-settings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";

const currencies = [
  { value: "USD", label: "USD - US Dollar" },
  { value: "EUR", label: "EUR - Euro" },
  { value: "GBP", label: "GBP - British Pound" },
  { value: "INR", label: "INR - Indian Rupee" },
  { value: "JPY", label: "JPY - Japanese Yen" },
  { value: "CAD", label: "CAD - Canadian Dollar" },
  { value: "AUD", label: "AUD - Australian Dollar" },
];

const dateFormats = [
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (US)" },
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (UK)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (ISO)" },
];

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

const SettingsPage = () => {
  const { data: settings, isLoading } = useGetSettings();
  const mutation = useCreateSettings();
  const { theme: currentTheme } = useTheme();

  const [currency, setCurrency] = useState("USD");
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");
  const [theme, setTheme] = useState("light");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [monthlyBudget, setMonthlyBudget] = useState("");

  useEffect(() => {
    if (settings) {
      setCurrency(settings.currency);
      setDateFormat(settings.dateFormat);
      setTheme(settings.theme);
      setEmailNotifications(settings.emailNotifications === 1);
      setBudgetAlerts(settings.budgetAlerts === 1);
      setMonthlyBudget(
        settings.monthlyBudgetLimit ? (settings.monthlyBudgetLimit / 100).toString() : ""
      );
    }
  }, [settings]);

  const { setTheme: setAppTheme } = useTheme();

  const handleSave = () => {
    mutation.mutate({
      currency,
      dateFormat,
      theme,
      emailNotifications: emailNotifications ? 1 : 0,
      budgetAlerts: budgetAlerts ? 1 : 0,
      monthlyBudgetLimit: monthlyBudget ? Math.round(parseFloat(monthlyBudget) * 100) : null,
    });

    // Apply theme immediately
    setAppTheme(theme);
  };

  const handleExportData = async () => {
    try {
      // You'll implement actual export logic here
      const response = await fetch("/api/export");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `finance-data-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="size-6 animate-spin text-slate-300" />
      </div>
    );
  }

  return (
    <div className="max-w-screen-2xl mx-auto w-full pb-10 -mt-24">
      <Card className="border-none drop-shadow-sm">
        <CardHeader className="gap-y-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-xl line-clamp-1">Settings</CardTitle>
            <CardDescription>Manage your account preferences</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Currency & Date Format */}
          <div>
            <h3 className="text-lg font-medium mb-4">Regional Settings</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="currency">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((curr) => (
                      <SelectItem key={curr.value} value={curr.value}>
                        {curr.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateFormat">Date Format</Label>
                <Select value={dateFormat} onValueChange={setDateFormat}>
                  <SelectTrigger id="dateFormat">
                    <SelectValue placeholder="Select date format" />
                  </SelectTrigger>
                  <SelectContent>
                    {dateFormats.map((format) => (
                      <SelectItem key={format.value} value={format.value}>
                        {format.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          {/* Appearance */}
          <div>
            <h3 className="text-lg font-medium mb-4">Appearance</h3>
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger id="theme" className="w-full md:w-[300px]">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  {themes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          {/* Budget Settings */}
          <div>
            <h3 className="text-lg font-medium mb-4">Budget Settings</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="monthlyBudget">Monthly Budget Limit</Label>
                <Input
                  id="monthlyBudget"
                  type="number"
                  placeholder="e.g., 5000"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  className="w-full md:w-[300px]"
                />
                <p className="text-sm text-muted-foreground">
                  Set your monthly spending limit in {currency}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Notifications */}
          <div>
            <h3 className="text-lg font-medium mb-4">Notifications</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="emailNotifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive email updates about your transactions
                  </p>
                </div>
                <Switch
                  id="emailNotifications"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="budgetAlerts">Budget Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified when you exceed your budget
                  </p>
                </div>
                <Switch
                  id="budgetAlerts"
                  checked={budgetAlerts}
                  onCheckedChange={setBudgetAlerts}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Data Management */}
          <div>
            <h3 className="text-lg font-medium mb-4">Data Management</h3>
            <div className="space-y-4">
              <div>
                <Button variant="outline" onClick={handleExportData}>
                  Export All Data
                </Button>
                <p className="text-sm text-muted-foreground mt-2">
                  Download all your financial data as CSV
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              disabled={mutation.isPending}
              className="w-full md:w-auto"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;