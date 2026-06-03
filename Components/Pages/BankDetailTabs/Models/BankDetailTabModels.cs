using BankProfiles.Web.Domain.Common.Metrics;

namespace BankProfiles.Web.Components.Pages.BankDetailTabs.Models;

public sealed record BankDetailTabDefinition(
    string Id,
    string IconClass,
    string Label,
    Type ComponentType);

public sealed record DemoMetric(string Label, string Value, string Icon);

public sealed record FeatureStatus(string Name, string Status, string Icon);

public sealed record FeeItem(string Label, string Value);

public sealed record FeeComparison(string Category, decimal Value, string Bucket);

public sealed record BankDetailMetricSection(
    string Key,
    string Title,
    string Icon,
    List<MetricDto> Metrics,
    bool ShowProgressBars);
