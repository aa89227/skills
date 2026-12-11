---
name: test-conventions
description: |
  Framework-neutral test structure conventions for NUnit or xUnit using Given/When/Then BDD format
  and Arrange/Act/Assert comments inside test methods. Use when writing or reviewing any test class
  to ensure the selected framework is applied consistently with readable scenarios.
  Trigger phrases: "test convention", "test structure", "Given When Then", "Arrange Act Assert",
  "test description", "Scenario test", "BDD test", "write test", "NUnit test", "xUnit test".
license: MIT
metadata:
  author: aa89227
  version: "1.3"
  tags: ["testing", "conventions", "nunit", "xunit", "bdd", "best-practices"]
---

# Test Conventions

## Instruction Retention

Read this file when this skill is first activated for the current task. Once read, retain and
follow its instructions without rereading the file on every turn or before every action.

Reread it only when the file may have changed, the current context no longer contains its
instructions (for example after context compaction or a new session), the instructions are
ambiguous or conflicting, or exact wording must be verified.

**Supported frameworks:** NUnit or xUnit.net. Choose one framework for the target test project and
apply its attributes, lifecycle, assertions, and test-project packages consistently.

## Choose a Test Framework First

Before writing or scaffolding tests:

1. Inspect the target test project and nearby tests for an existing framework. Preserve an
   established NUnit or xUnit convention; do not migrate it implicitly.
2. If the project is new or has no established convention and the user has not specified one, ask
   the user to choose **NUnit or xUnit** before generating test code or installing test packages.
3. Use only the selected framework's test attributes, lifecycle hooks, fixtures, assertions, and
   integration packages. Do not mix NUnit and xUnit APIs in one test project.
4. The order of the examples in this file is not a default. Never select NUnit merely because an
   example or a template appears first.

## General Rules

- Read [BDD scenarios](references/bdd.md) when writing or reviewing behavior scenarios. Use domain
  language for the action or event in `When` and describe an observable outcome in `Then`.
- Name each test method after its **Scenario** using a concise summary in the domain language.
- Add a separate `[Description]` with the human-readable Given/When/Then scenario to every test
  method. Use `NUnit.Framework.DescriptionAttribute` for NUnit and
  `System.ComponentModel.DescriptionAttribute` for xUnit. xUnit may also use searchable traits.
- Inside the method, use `// Arrange`, `// Act`, `// Assert` comments to separate phases.

## Framework Mapping

| Concern | NUnit | xUnit.net |
|---|---|---|
| Test declaration | `[Test]` | `[Fact]` or `[Theory]` |
| Scenario name | Descriptive method name | Descriptive method name |
| Scenario description | `[NUnit.Framework.Description("""...""")]` | `[System.ComponentModel.Description("""...""")]` |
| Per-test lifecycle | `[SetUp]` / `[TearDown]` when needed | Constructor or `IAsyncLifetime` when needed |
| Assertions | `Assert.That(actual, Is.EqualTo(expected))` | `Assert.Equal(expected, actual)` |

## Test Structure

### NUnit: `[Description]` Format

```csharp
[Test]
[Description("""
Given: A category exists in the system
And: The category contains two products
When: Query the product list for that category
Then: Should return two products
""")]
public async Task CategoryProductListReturnsTwoProducts()
{
    // Arrange
    var categoryId = await Server.CreateCategory();
    await Server.CreateProduct(categoryId, "Widget A");
    await Server.CreateProduct(categoryId, "Widget B");

    // Act
    var response = await Client.Product().GetProductsByCategoryAsync(categoryId);

    // Assert
    response.EnsureSuccessStatusCode();
    var json = await response.Content.ReadAsStringAsync();
    await VerifyJsonSnapshotAsync(json, "Product.QueryByCategory");
}
```

### xUnit: `[Description]` format

Use `[Fact]` or `[Theory]` to declare the test, and put the Given/When/Then text in
`System.ComponentModel.DescriptionAttribute`. `DisplayName` controls the runner's display label
independently.

```csharp
[Fact]
[System.ComponentModel.Description("""
Given: A category exists in the system
And: The category contains two products
When: Query the product list for that category
Then: Should return two products
""")]
public async Task CategoryProductListReturnsTwoProducts()
{
    // Arrange
    var categoryId = await Server.CreateCategory();
    await Server.CreateProduct(categoryId, "Widget A");
    await Server.CreateProduct(categoryId, "Widget B");

    // Act
    var response = await Client.Product().GetProductsByCategoryAsync(categoryId);

    // Assert
    response.EnsureSuccessStatusCode();
    var json = await response.Content.ReadAsStringAsync();
    await VerifyJsonSnapshotAsync(json, "Product.QueryByCategory");
}
```

### Expect List (optional — under Then)

When `Then` alone cannot clearly express what the test focuses on (e.g., complex responses, framework-level assertions), add a bullet list of **behavior-level** expectations:

The example uses NUnit. For xUnit, use the corresponding attributes from the framework mapping
and keep the same description text.

```csharp
[Test]
[Description("""
Given: A category exists in the system
And: The category contains two products and one archived product
When: Query the product list for that category
Then: Should return the active product list
- contains exactly 2 items
- excludes archived products
- items sorted by name ascending
""")]
public async Task QueryActiveProductListForCategory()
{
    // Arrange
    var categoryId = await Server.CreateCategory();
    await Server.CreateProduct(categoryId, "Widget B");
    await Server.CreateProduct(categoryId, "Widget A");
    await Server.CreateArchivedProduct(categoryId, "Old Widget");

    // Act
    var response = await Client.Product().GetProductsByCategoryAsync(categoryId);

    // Assert
    response.EnsureSuccessStatusCode();
    var json = await response.Content.ReadAsStringAsync();
    await VerifyJsonSnapshotAsync(json, "Product.QueryActiveByCategory");
}
```

Rules:
- List items describe **behavior / focus**, not field-level details (field validation is the snapshot's job).
- Only add when `Then` alone is ambiguous — simple scenarios don't need it.
- Each bullet should answer "what aspect of the response are we verifying?"

### Multi-step Scenario (optional When/Then)

When a test needs to verify a sequence of behaviors:

The example uses NUnit. For xUnit, use the corresponding attributes and assertion API, retaining
the scenario name, description text, and repeated `// Act` and `// Assert` phases.

```csharp
[Test]
[Description("""
Given: A category exists in the system
And: The category contains one tag
When: Remove the tag from the category
Then: The tag should be removed successfully
When: Query the category tags
Then: Should return an empty list
""")]
public async Task RemoveTagThenQueryShouldBeEmpty()
{
    // Arrange
    var categoryId = await Given.CategoryExists();
    var tagId = await Given.TagExistsInCategory(categoryId);

    // Act
    var deleteResponse = await Client.Category().RemoveTagAsync(categoryId, tagId);

    // Assert
    deleteResponse.EnsureSuccessStatusCode();

    // Act
    var queryResponse = await Client.Category().GetTagsAsync<List<object>>(categoryId);

    // Assert
    Assert.That(queryResponse, Is.Empty);
}
```

### Description Field Reference

| Field | Required | Description |
|---|---|---|
| `Given:` | Yes | Initial state / preconditions |
| `And:` | No | Additional preconditions or steps (repeatable) |
| `When:` | Yes | Domain action or event that triggers the behavior |
| `Then:` | Yes | Expected outcome observable by the actor or caller |
| Additional `When:/Then:` | No | For multi-step behavior verification |
| Expect list (under `Then:`) | No | Behavior-level bullets clarifying test focus when `Then` is ambiguous |

## Rules

1. **Framework is explicit** — preserve the repository convention or obtain the user's NUnit/xUnit
   choice before scaffolding a new test project.
2. **Use the selected declaration** — `[Test]` for NUnit; `[Fact]`/`[Theory]` for xUnit.
3. **Name and describe the scenario** — use a concise scenario name for the method and a separate
   `[Description]` for the full Given/When/Then text in both frameworks.
4. **`// Arrange`, `// Act`, `// Assert`** — always present, in this order.
5. **Multi-step**: repeat `// Act` and `// Assert` pairs when verifying sequential behaviors.
6. **One scenario per test** — don't combine unrelated assertions.
7. **Expect list is optional** — only add when `Then` alone cannot clarify what the test focuses on.
   List behavior-level expectations, not field-level details.

## Additional Resources

### Reference Files

- **`references/reviewer-checklist.md`** — Reviewer checklist for verifying test convention compliance
