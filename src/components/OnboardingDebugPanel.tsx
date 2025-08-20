import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  debugOnboarding,
  checkOnboardingSync,
  resetOnboarding,
  forceRestoreOnboarding,
  type DebugInfo,
} from "@/utils/debugOnboarding";
import {
  exportOnboardingLogs,
  printOnboardingSummary,
  clearOnboardingLogs,
} from "@/utils/onboardingLogger";
import { Ionicons } from "@expo/vector-icons";

export function OnboardingDebugPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState<DebugInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<any>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [logs, setLogs] = useState<any>(null);

  const runDiagnostics = async () => {
    setIsLoading(true);
    try {
      const info = await debugOnboarding();
      setDebugInfo(info);
      setIsExpanded(true);
    } catch (error) {
      Alert.alert("Error", "Failed to run diagnostics");
    } finally {
      setIsLoading(false);
    }
  };

  const checkSync = async () => {
    setIsLoading(true);
    try {
      const status = await checkOnboardingSync();
      setSyncStatus(status);
      setIsExpanded(true);
    } catch (error) {
      Alert.alert("Error", "Failed to check sync status");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    Alert.alert(
      "Reset Onboarding",
      "This will clear all onboarding progress. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              await resetOnboarding();
              Alert.alert("Success", "Onboarding data reset");
              setDebugInfo(null);
              setSyncStatus(null);
            } catch (error) {
              Alert.alert("Error", "Failed to reset onboarding");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ],
    );
  };

  const handleRestore = async () => {
    setIsLoading(true);
    try {
      const success = await forceRestoreOnboarding();
      Alert.alert(
        success ? "Success" : "Failed",
        success
          ? "Onboarding progress restored from database"
          : "No data to restore from database",
      );
    } catch (error) {
      Alert.alert("Error", "Failed to restore progress");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportLogs = async () => {
    setIsLoading(true);
    try {
      const exportedLogs = await exportOnboardingLogs();
      setLogs(exportedLogs);
      Alert.alert("Success", "Logs exported successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to export logs");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintSummary = () => {
    printOnboardingSummary();
    Alert.alert("Success", "Check console for summary");
  };

  const handleClearLogs = () => {
    Alert.alert(
      "Clear Logs",
      "This will clear all onboarding logs. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            clearOnboardingLogs();
            setLogs(null);
            Alert.alert("Success", "Logs cleared");
          },
        },
      ],
    );
  };

  // Minimized view
  if (!isExpanded) {
    return (
      <TouchableOpacity
        onPress={() => setIsExpanded(true)}
        style={{
          position: "absolute",
          bottom: 100,
          right: 20,
          backgroundColor: "#4B5563",
          borderRadius: 30,
          width: 60,
          height: 60,
          justifyContent: "center",
          alignItems: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
          zIndex: 1000,
        }}
      >
        <Ionicons name="bug" size={30} color="white" />
      </TouchableOpacity>
    );
  }

  // Expanded view
  return (
    <View
      style={{
        position: "absolute",
        bottom: 20,
        left: 20,
        right: 20,
        maxHeight: "70%",
        backgroundColor: "white",
        borderRadius: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        zIndex: 1000,
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          padding: 15,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold", color: "#1F2937" }}>
          Onboarding Debug Panel
        </Text>
        <TouchableOpacity onPress={() => setIsExpanded(false)}>
          <Ionicons name="close-circle" size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={{ maxHeight: 400, padding: 15 }}>
        {/* Action Buttons */}
        <View style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            <DebugButton
              title="Run Diagnostics"
              onPress={runDiagnostics}
              color="#10B981"
              icon="medical"
            />
            <DebugButton
              title="Check Sync"
              onPress={checkSync}
              color="#3B82F6"
              icon="sync"
            />
            <DebugButton
              title="Restore from DB"
              onPress={handleRestore}
              color="#8B5CF6"
              icon="cloud-download"
            />
            <DebugButton
              title="Reset All"
              onPress={handleReset}
              color="#EF4444"
              icon="trash"
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 10,
            }}
          >
            <DebugButton
              title="Export Logs"
              onPress={handleExportLogs}
              color="#F59E0B"
              icon="download"
            />
            <DebugButton
              title="Print Summary"
              onPress={handlePrintSummary}
              color="#06B6D4"
              icon="print"
            />
            <DebugButton
              title="Clear Logs"
              onPress={handleClearLogs}
              color="#6B7280"
              icon="trash-outline"
            />
          </View>
        </View>

        {/* Loading */}
        {isLoading && (
          <View style={{ alignItems: "center", padding: 20 }}>
            <ActivityIndicator size="large" color="#6B7280" />
          </View>
        )}

        {/* Debug Info */}
        {debugInfo && !isLoading && (
          <View>
            <DebugSection title="Authentication">
              <InfoRow
                label="Authenticated"
                value={debugInfo.authStatus.isAuthenticated}
              />
              <InfoRow
                label="User ID"
                value={debugInfo.authStatus.userId || "None"}
              />
              <InfoRow
                label="Session Exists"
                value={debugInfo.authStatus.sessionExists}
              />
            </DebugSection>

            <DebugSection title="Local Storage">
              <InfoRow
                label="Data Exists"
                value={debugInfo.localStorage.exists}
              />
              {debugInfo.localStorage.data && (
                <>
                  <InfoRow
                    label="Current Step"
                    value={debugInfo.localStorage.data.currentStep}
                  />
                  <InfoRow
                    label="Completed Steps"
                    value={
                      debugInfo.localStorage.data.completedSteps?.join(", ") ||
                      "None"
                    }
                  />
                </>
              )}
              {debugInfo.localStorage.error && (
                <InfoRow
                  label="Error"
                  value={debugInfo.localStorage.error}
                  error
                />
              )}
            </DebugSection>

            <DebugSection title="RPC Functions">
              <InfoRow
                label="get_progress Works"
                value={debugInfo.rpcTests.getProgressWorks}
              />
              {debugInfo.rpcTests.getProgressData && (
                <InfoRow
                  label="Progress Data"
                  value={JSON.stringify(
                    debugInfo.rpcTests.getProgressData,
                    null,
                    2,
                  )}
                  mono
                />
              )}
              {debugInfo.rpcTests.getProgressError && (
                <InfoRow
                  label="get_progress Error"
                  value={debugInfo.rpcTests.getProgressError}
                  error
                />
              )}
              <InfoRow
                label="update_progress Works"
                value={debugInfo.rpcTests.updateProgressWorks}
              />
              {debugInfo.rpcTests.updateProgressError && (
                <InfoRow
                  label="update_progress Error"
                  value={debugInfo.rpcTests.updateProgressError}
                  error
                />
              )}
            </DebugSection>

            <DebugSection title="Database">
              <InfoRow
                label="Progress Exists"
                value={debugInfo.database.progressExists}
              />
              <InfoRow
                label="Profile Exists"
                value={debugInfo.database.profileExists}
              />
              {debugInfo.database.error && (
                <InfoRow label="Error" value={debugInfo.database.error} error />
              )}
            </DebugSection>
          </View>
        )}

        {/* Sync Status */}
        {syncStatus && !isLoading && (
          <View>
            <DebugSection title="Sync Status">
              <InfoRow label="In Sync" value={syncStatus.inSync} />
              {syncStatus.issues.length > 0 && (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ fontWeight: "bold", marginBottom: 5 }}>
                    Issues:
                  </Text>
                  {syncStatus.issues.map((issue: string, index: number) => (
                    <Text
                      key={index}
                      style={{
                        color: "#EF4444",
                        marginLeft: 10,
                        marginBottom: 3,
                      }}
                    >
                      • {issue}
                    </Text>
                  ))}
                </View>
              )}
              {syncStatus.localData && (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ fontWeight: "bold" }}>Local Data:</Text>
                  <Text
                    style={{
                      fontFamily: "monospace",
                      fontSize: 12,
                      marginTop: 5,
                    }}
                  >
                    {JSON.stringify(syncStatus.localData, null, 2)}
                  </Text>
                </View>
              )}
              {syncStatus.databaseData && (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ fontWeight: "bold" }}>Database Data:</Text>
                  <Text
                    style={{
                      fontFamily: "monospace",
                      fontSize: 12,
                      marginTop: 5,
                    }}
                  >
                    {JSON.stringify(syncStatus.databaseData, null, 2)}
                  </Text>
                </View>
              )}
            </DebugSection>
          </View>
        )}

        {/* Logs Display */}
        {logs && !isLoading && (
          <View>
            <DebugSection title="Onboarding Logs">
              <InfoRow label="Total Logs" value={logs.logs?.length || 0} />
              <InfoRow label="Timestamp" value={logs.timestamp} />
              {logs.summary && (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ fontWeight: "bold", marginBottom: 5 }}>
                    Summary:
                  </Text>
                  <InfoRow
                    label="Total Duration"
                    value={`${Math.round(logs.summary.totalDuration / 1000)}s`}
                  />
                  <InfoRow label="Errors" value={logs.summary.errors} />
                  <InfoRow
                    label="Saves"
                    value={`${logs.summary.saveSuccess}/${logs.summary.saves}`}
                  />
                  <InfoRow
                    label="Loads"
                    value={`${logs.summary.loadSuccess}/${logs.summary.loads}`}
                  />
                </View>
              )}
              {logs.logs && logs.logs.length > 0 && (
                <View style={{ marginTop: 10 }}>
                  <Text style={{ fontWeight: "bold", marginBottom: 5 }}>
                    Recent Logs:
                  </Text>
                  {logs.logs.slice(-10).map((log: any, index: number) => (
                    <View
                      key={index}
                      style={{
                        backgroundColor: "#F3F4F6",
                        padding: 8,
                        marginBottom: 5,
                        borderRadius: 4,
                      }}
                    >
                      <Text style={{ fontSize: 12, color: "#6B7280" }}>
                        [{log.type}] {log.action}
                      </Text>
                      {log.step && (
                        <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
                          Step: {log.step}
                        </Text>
                      )}
                    </View>
                  ))}
                  {logs.logs.length > 10 && (
                    <Text
                      style={{
                        fontSize: 12,
                        color: "#6B7280",
                        fontStyle: "italic",
                      }}
                    >
                      ... and {logs.logs.length - 10} more logs
                    </Text>
                  )}
                </View>
              )}
            </DebugSection>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Helper Components
function DebugButton({
  title,
  onPress,
  color,
  icon,
}: {
  title: string;
  onPress: () => void;
  color: string;
  icon: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: color,
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 5,
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
      }}
    >
      <Ionicons name={icon as any} size={16} color="white" />
      <Text style={{ color: "white", fontWeight: "600" }}>{title}</Text>
    </TouchableOpacity>
  );
}

function DebugSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "bold",
          marginBottom: 10,
          color: "#374151",
        }}
      >
        {title}
      </Text>
      <View style={{ paddingLeft: 10 }}>{children}</View>
    </View>
  );
}

function InfoRow({
  label,
  value,
  error = false,
  mono = false,
}: {
  label: string;
  value: any;
  error?: boolean;
  mono?: boolean;
}) {
  const displayValue =
    typeof value === "boolean" ? (value ? "✅ Yes" : "❌ No") : value;

  return (
    <View style={{ flexDirection: "row", marginBottom: 5, gap: 10 }}>
      <Text style={{ fontWeight: "600", color: "#6B7280" }}>{label}:</Text>
      <Text
        style={{
          flex: 1,
          color: error ? "#EF4444" : "#374151",
          fontFamily: mono ? "monospace" : undefined,
          fontSize: mono ? 12 : 14,
        }}
      >
        {displayValue}
      </Text>
    </View>
  );
}
