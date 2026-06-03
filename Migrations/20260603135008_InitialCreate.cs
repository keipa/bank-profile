using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace BankProfiles.Web.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "BankOnboardingSubmissions",
                columns: table => new
                {
                    SubmissionId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    ProposedBankName = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    ProposedCountryCode = table.Column<string>(type: "TEXT", maxLength: 10, nullable: false),
                    ProposedWebsiteUrl = table.Column<string>(type: "TEXT", maxLength: 300, nullable: true),
                    SubmissionNotes = table.Column<string>(type: "TEXT", maxLength: 2000, nullable: true),
                    ContactEmail = table.Column<string>(type: "TEXT", maxLength: 320, nullable: true),
                    SubmitterIP = table.Column<string>(type: "TEXT", maxLength: 45, nullable: true),
                    SubmittedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')"),
                    Status = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false, defaultValue: "Pending"),
                    ApprovedBankCode = table.Column<string>(type: "TEXT", maxLength: 50, nullable: true),
                    ReviewedDate = table.Column<DateTime>(type: "TEXT", nullable: true),
                    ReviewNotes = table.Column<string>(type: "TEXT", maxLength: 2000, nullable: true),
                    RejectionReason = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BankOnboardingSubmissions", x => x.SubmissionId);
                });

            migrationBuilder.CreateTable(
                name: "Banks",
                columns: table => new
                {
                    BankId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankCode = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false),
                    ViewCount = table.Column<long>(type: "INTEGER", nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')"),
                    LastViewedDate = table.Column<DateTime>(type: "TEXT", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Banks", x => x.BankId);
                });

            migrationBuilder.CreateTable(
                name: "BankSnapshots",
                columns: table => new
                {
                    SnapshotId = table.Column<long>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankCode = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false),
                    ProfileJson = table.Column<string>(type: "TEXT", nullable: false),
                    EventSequenceUpTo = table.Column<long>(type: "INTEGER", nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BankSnapshots", x => x.SnapshotId);
                });

            migrationBuilder.CreateTable(
                name: "FeedbackSubmissions",
                columns: table => new
                {
                    SubmissionId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    SubmitterIP = table.Column<string>(type: "TEXT", maxLength: 45, nullable: false),
                    SubmissionDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FeedbackSubmissions", x => x.SubmissionId);
                });

            migrationBuilder.CreateTable(
                name: "MetricEvents",
                columns: table => new
                {
                    EventId = table.Column<long>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankCode = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false),
                    Country = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    MetricName = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    MetricValue = table.Column<string>(type: "TEXT", nullable: false),
                    MetricType = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false),
                    Comment = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: true),
                    CreatedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')"),
                    UpdatedDate = table.Column<DateTime>(type: "TEXT", nullable: true),
                    EventVersion = table.Column<int>(type: "INTEGER", nullable: false, defaultValue: 1),
                    EventSequence = table.Column<long>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MetricEvents", x => x.EventId);
                });

            migrationBuilder.CreateTable(
                name: "RatingCriterias",
                columns: table => new
                {
                    CriteriaId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    DisplayOrder = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RatingCriterias", x => x.CriteriaId);
                });

            migrationBuilder.CreateTable(
                name: "MetricFeedbacks",
                columns: table => new
                {
                    FeedbackId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankId = table.Column<int>(type: "INTEGER", nullable: true),
                    BankCode = table.Column<string>(type: "TEXT", maxLength: 50, nullable: true),
                    MetricCategory = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    MetricName = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    MetricPath = table.Column<string>(type: "TEXT", maxLength: 200, nullable: true),
                    CurrentValue = table.Column<string>(type: "TEXT", maxLength: 500, nullable: true),
                    SuggestedValue = table.Column<string>(type: "TEXT", maxLength: 500, nullable: true),
                    Explanation = table.Column<string>(type: "TEXT", maxLength: 2000, nullable: false),
                    SubmitterIP = table.Column<string>(type: "TEXT", maxLength: 45, nullable: true),
                    SubmittedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')"),
                    Status = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false, defaultValue: "Pending"),
                    ReviewNotes = table.Column<string>(type: "TEXT", maxLength: 2000, nullable: true),
                    ReviewedDate = table.Column<DateTime>(type: "TEXT", nullable: true),
                    ReviewedBy = table.Column<string>(type: "TEXT", maxLength: 100, nullable: true),
                    AppliedEventId = table.Column<long>(type: "INTEGER", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "BLOB", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MetricFeedbacks", x => x.FeedbackId);
                    table.ForeignKey(
                        name: "FK_MetricFeedbacks_Banks_BankId",
                        column: x => x.BankId,
                        principalTable: "Banks",
                        principalColumn: "BankId",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "UserRatingSubmissions",
                columns: table => new
                {
                    SubmissionId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankId = table.Column<int>(type: "INTEGER", nullable: false),
                    SubmitterIP = table.Column<string>(type: "TEXT", maxLength: 45, nullable: true),
                    Comment = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: true),
                    ServiceRating = table.Column<decimal>(type: "TEXT", precision: 4, scale: 2, nullable: false),
                    FeesRating = table.Column<decimal>(type: "TEXT", precision: 4, scale: 2, nullable: false),
                    ConvenienceRating = table.Column<decimal>(type: "TEXT", precision: 4, scale: 2, nullable: false),
                    DigitalServicesRating = table.Column<decimal>(type: "TEXT", precision: 4, scale: 2, nullable: false),
                    CustomerSupportRating = table.Column<decimal>(type: "TEXT", precision: 4, scale: 2, nullable: false),
                    SubmittedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserRatingSubmissions", x => x.SubmissionId);
                    table.ForeignKey(
                        name: "FK_UserRatingSubmissions_Banks_BankId",
                        column: x => x.BankId,
                        principalTable: "Banks",
                        principalColumn: "BankId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ViewHistory",
                columns: table => new
                {
                    HistoryId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankId = table.Column<int>(type: "INTEGER", nullable: false),
                    ViewCount = table.Column<long>(type: "INTEGER", nullable: false),
                    RecordedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ViewHistory", x => x.HistoryId);
                    table.ForeignKey(
                        name: "FK_ViewHistory_Banks_BankId",
                        column: x => x.BankId,
                        principalTable: "Banks",
                        principalColumn: "BankId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RatingHistories",
                columns: table => new
                {
                    HistoryId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankId = table.Column<int>(type: "INTEGER", nullable: false),
                    CriteriaId = table.Column<int>(type: "INTEGER", nullable: false),
                    OverallRating = table.Column<decimal>(type: "TEXT", precision: 4, scale: 2, nullable: false),
                    RecordedDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RatingHistories", x => x.HistoryId);
                    table.ForeignKey(
                        name: "FK_RatingHistories_Banks_BankId",
                        column: x => x.BankId,
                        principalTable: "Banks",
                        principalColumn: "BankId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_RatingHistories_RatingCriterias_CriteriaId",
                        column: x => x.CriteriaId,
                        principalTable: "RatingCriterias",
                        principalColumn: "CriteriaId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "BankRatings",
                columns: table => new
                {
                    RatingId = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    BankId = table.Column<int>(type: "INTEGER", nullable: false),
                    CriteriaId = table.Column<int>(type: "INTEGER", nullable: false),
                    UserRatingSubmissionId = table.Column<int>(type: "INTEGER", nullable: true),
                    RatingValue = table.Column<decimal>(type: "TEXT", precision: 4, scale: 2, nullable: false),
                    RatingDate = table.Column<DateTime>(type: "TEXT", nullable: false, defaultValueSql: "datetime('now')"),
                    Notes = table.Column<string>(type: "TEXT", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BankRatings", x => x.RatingId);
                    table.ForeignKey(
                        name: "FK_BankRatings_Banks_BankId",
                        column: x => x.BankId,
                        principalTable: "Banks",
                        principalColumn: "BankId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_BankRatings_RatingCriterias_CriteriaId",
                        column: x => x.CriteriaId,
                        principalTable: "RatingCriterias",
                        principalColumn: "CriteriaId",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_BankRatings_UserRatingSubmissions_UserRatingSubmissionId",
                        column: x => x.UserRatingSubmissionId,
                        principalTable: "UserRatingSubmissions",
                        principalColumn: "SubmissionId");
                });

            migrationBuilder.InsertData(
                table: "RatingCriterias",
                columns: new[] { "CriteriaId", "DisplayOrder", "Name" },
                values: new object[,]
                {
                    { 1, 1, "Service" },
                    { 2, 2, "Fees" },
                    { 3, 3, "Convenience" },
                    { 4, 4, "Digital Services" },
                    { 5, 5, "Customer Support" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_BankOnboardingSubmissions_ApprovedBankCode",
                table: "BankOnboardingSubmissions",
                column: "ApprovedBankCode");

            migrationBuilder.CreateIndex(
                name: "IX_BankOnboardingSubmissions_Status",
                table: "BankOnboardingSubmissions",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_BankOnboardingSubmissions_SubmittedDate",
                table: "BankOnboardingSubmissions",
                column: "SubmittedDate");

            migrationBuilder.CreateIndex(
                name: "IX_BankOnboardingSubmissions_SubmitterIP_SubmittedDate",
                table: "BankOnboardingSubmissions",
                columns: new[] { "SubmitterIP", "SubmittedDate" });

            migrationBuilder.CreateIndex(
                name: "IX_BankRatings_BankId_CriteriaId",
                table: "BankRatings",
                columns: new[] { "BankId", "CriteriaId" });

            migrationBuilder.CreateIndex(
                name: "IX_BankRatings_CriteriaId",
                table: "BankRatings",
                column: "CriteriaId");

            migrationBuilder.CreateIndex(
                name: "IX_BankRatings_UserRatingSubmissionId",
                table: "BankRatings",
                column: "UserRatingSubmissionId");

            migrationBuilder.CreateIndex(
                name: "IX_Banks_BankCode",
                table: "Banks",
                column: "BankCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Banks_ViewCount",
                table: "Banks",
                column: "ViewCount");

            migrationBuilder.CreateIndex(
                name: "IX_BankSnapshots_BankCode_EventSequenceUpTo",
                table: "BankSnapshots",
                columns: new[] { "BankCode", "EventSequenceUpTo" });

            migrationBuilder.CreateIndex(
                name: "IX_FeedbackSubmissions_SubmissionDate",
                table: "FeedbackSubmissions",
                column: "SubmissionDate");

            migrationBuilder.CreateIndex(
                name: "IX_FeedbackSubmissions_SubmitterIP",
                table: "FeedbackSubmissions",
                column: "SubmitterIP");

            migrationBuilder.CreateIndex(
                name: "IX_FeedbackSubmissions_SubmitterIP_SubmissionDate",
                table: "FeedbackSubmissions",
                columns: new[] { "SubmitterIP", "SubmissionDate" });

            migrationBuilder.CreateIndex(
                name: "IX_MetricEvents_BankCode",
                table: "MetricEvents",
                column: "BankCode");

            migrationBuilder.CreateIndex(
                name: "IX_MetricEvents_BankCode_EventSequence",
                table: "MetricEvents",
                columns: new[] { "BankCode", "EventSequence" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_MetricEvents_BankCode_MetricName_CreatedDate",
                table: "MetricEvents",
                columns: new[] { "BankCode", "MetricName", "CreatedDate" });

            migrationBuilder.CreateIndex(
                name: "IX_MetricFeedbacks_BankCode",
                table: "MetricFeedbacks",
                column: "BankCode");

            migrationBuilder.CreateIndex(
                name: "IX_MetricFeedbacks_BankId",
                table: "MetricFeedbacks",
                column: "BankId");

            migrationBuilder.CreateIndex(
                name: "IX_MetricFeedbacks_MetricPath",
                table: "MetricFeedbacks",
                column: "MetricPath");

            migrationBuilder.CreateIndex(
                name: "IX_MetricFeedbacks_ReviewedDate",
                table: "MetricFeedbacks",
                column: "ReviewedDate");

            migrationBuilder.CreateIndex(
                name: "IX_MetricFeedbacks_Status",
                table: "MetricFeedbacks",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_MetricFeedbacks_SubmittedDate",
                table: "MetricFeedbacks",
                column: "SubmittedDate");

            migrationBuilder.CreateIndex(
                name: "IX_RatingCriterias_DisplayOrder",
                table: "RatingCriterias",
                column: "DisplayOrder");

            migrationBuilder.CreateIndex(
                name: "IX_RatingHistories_BankId_CriteriaId_RecordedDate",
                table: "RatingHistories",
                columns: new[] { "BankId", "CriteriaId", "RecordedDate" });

            migrationBuilder.CreateIndex(
                name: "IX_RatingHistories_CriteriaId",
                table: "RatingHistories",
                column: "CriteriaId");

            migrationBuilder.CreateIndex(
                name: "IX_UserRatingSubmissions_BankId",
                table: "UserRatingSubmissions",
                column: "BankId");

            migrationBuilder.CreateIndex(
                name: "IX_UserRatingSubmissions_SubmittedDate",
                table: "UserRatingSubmissions",
                column: "SubmittedDate");

            migrationBuilder.CreateIndex(
                name: "IX_UserRatingSubmissions_SubmitterIP_SubmittedDate",
                table: "UserRatingSubmissions",
                columns: new[] { "SubmitterIP", "SubmittedDate" });

            migrationBuilder.CreateIndex(
                name: "IX_ViewHistory_BankId_RecordedDate",
                table: "ViewHistory",
                columns: new[] { "BankId", "RecordedDate" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BankOnboardingSubmissions");

            migrationBuilder.DropTable(
                name: "BankRatings");

            migrationBuilder.DropTable(
                name: "BankSnapshots");

            migrationBuilder.DropTable(
                name: "FeedbackSubmissions");

            migrationBuilder.DropTable(
                name: "MetricEvents");

            migrationBuilder.DropTable(
                name: "MetricFeedbacks");

            migrationBuilder.DropTable(
                name: "RatingHistories");

            migrationBuilder.DropTable(
                name: "ViewHistory");

            migrationBuilder.DropTable(
                name: "UserRatingSubmissions");

            migrationBuilder.DropTable(
                name: "RatingCriterias");

            migrationBuilder.DropTable(
                name: "Banks");
        }
    }
}
