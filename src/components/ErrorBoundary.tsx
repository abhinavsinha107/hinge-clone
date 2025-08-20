import React, { Component, ErrorInfo, ReactNode } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Updates from "expo-updates";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
      showDetails: false,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to console in development
    if (__DEV__) {
      console.error("ErrorBoundary caught an error:", error, errorInfo);
    }

    // Update state with error info
    this.setState({
      error,
      errorInfo,
    });

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // You can also log to an error reporting service here
    // Example: Sentry.captureException(error, { extra: errorInfo });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    });
  };

  handleReload = async () => {
    try {
      if (!__DEV__) {
        await Updates.reloadAsync();
      } else {
        this.handleReset();
      }
    } catch (e) {
      console.error("Failed to reload app:", e);
      this.handleReset();
    }
  };

  toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return <>{this.props.fallback}</>;
      }

      // Default error UI
      return (
        <SafeAreaView className="flex-1 bg-white">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <View className="flex-1 justify-center items-center px-6 py-8">
              {/* Error Icon */}
              <View className="w-24 h-24 rounded-full bg-red-100 items-center justify-center mb-6">
                <Ionicons name="bug-outline" size={48} color="#EF4444" />
              </View>

              {/* Error Title */}
              <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
                Oops! Something went wrong
              </Text>

              {/* Error Message */}
              <Text className="text-gray-600 text-center mb-8 leading-6">
                We encountered an unexpected error. Don't worry, your data is
                safe. You can try reloading the app or contact support if the
                problem persists.
              </Text>

              {/* Action Buttons */}
              <View className="w-full space-y-3 mb-6">
                <TouchableOpacity
                  onPress={this.handleReload}
                  className="bg-purple-600 px-6 py-4 rounded-2xl items-center"
                >
                  <View className="flex-row items-center">
                    <Ionicons
                      name="refresh-outline"
                      size={20}
                      color="white"
                      style={{ marginRight: 8 }}
                    />
                    <Text className="text-white font-semibold text-lg">
                      Reload App
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={this.handleReset}
                  className="bg-gray-100 px-6 py-4 rounded-2xl items-center"
                >
                  <Text className="text-gray-700 font-semibold text-lg">
                    Try Again
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Error Details Toggle (Dev Mode) */}
              {__DEV__ && this.state.error && (
                <View className="w-full">
                  <TouchableOpacity
                    onPress={this.toggleDetails}
                    className="flex-row items-center justify-center py-2"
                  >
                    <Text className="text-gray-500 text-sm mr-2">
                      {this.state.showDetails
                        ? "Hide Details"
                        : "Show Details"}
                    </Text>
                    <Ionicons
                      name={
                        this.state.showDetails
                          ? "chevron-up-outline"
                          : "chevron-down-outline"
                      }
                      size={16}
                      color="#6B7280"
                    />
                  </TouchableOpacity>

                  {/* Error Details */}
                  {this.state.showDetails && (
                    <View className="bg-gray-50 rounded-xl p-4 mt-2">
                      <Text className="text-red-600 font-semibold mb-2">
                        Error:
                      </Text>
                      <Text className="text-gray-700 text-xs mb-4 font-mono">
                        {this.state.error.toString()}
                      </Text>

                      {this.state.errorInfo && (
                        <>
                          <Text className="text-red-600 font-semibold mb-2">
                            Component Stack:
                          </Text>
                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={true}
                            className="max-h-32"
                          >
                            <Text className="text-gray-700 text-xs font-mono">
                              {this.state.errorInfo.componentStack}
                            </Text>
                          </ScrollView>
                        </>
                      )}
                    </View>
                  )}
                </View>
              )}

              {/* Help Text */}
              <View className="mt-8 px-4">
                <View className="flex-row items-start">
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color="#6B7280"
                    style={{ marginTop: 2, marginRight: 8 }}
                  />
                  <View className="flex-1">
                    <Text className="text-gray-600 text-sm leading-5">
                      If this problem continues, please contact our support
                      team with a screenshot of this screen.
                    </Text>
                    {__DEV__ && (
                      <Text className="text-gray-500 text-xs mt-2">
                        Development mode: Error details are available above
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

// HOC for wrapping components with error boundary
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode,
  onError?: (error: Error, errorInfo: ErrorInfo) => void
) {
  return (props: P) => (
    <ErrorBoundary fallback={fallback} onError={onError}>
      <Component {...props} />
    </ErrorBoundary>
  );
}
