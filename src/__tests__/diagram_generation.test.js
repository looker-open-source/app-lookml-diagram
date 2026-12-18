// © 2019 Google LLC.  All rights reserved.
//
// This software is subject to the Google Cloud Terms of Service, as
// modified by the "General Software Terms" of the Google Cloud Service Specific Terms, available at: https://cloud.google.com/terms/service-terms.

import {database_simple_view_explore, database_simple_view_output} from "./test_data/diagrams_basic"
import {model_few_views_explore, model_few_views_output} from "./test_data/diagrams_polls"
import {github_commit_explore, github_commit_dimensions} from "./test_data/github_commit"
import {github_pr_explore, github_pr_dimensions} from "./test_data/github_pr"
import {diagrams_gov_explore, diagrams_gov_dimensions} from "./test_data/diagrams_gov"
import {diagrams_universe_explore, diagrams_universe_dimensions} from "./test_data/diagrams_universe"
import {bigquery_block_explore, bigquery_block_dimensions} from "./test_data/bigquery_block"
import {
  generateExploreDiagram,
  generateMinimapDiagram,
  generateModelDiagrams,
} from "../utils/LookmlDiagrammer"

const cases = [
  [
    database_simple_view_explore,
    database_simple_view_output,
    true,
    "all"
  ],
  [
    model_few_views_explore,
    model_few_views_output,
    true,
    "all"
  ],
  [
    github_commit_explore,
    github_commit_dimensions,
    true,
    "all"
  ],
  [
    github_pr_explore,
    github_pr_dimensions,
    false,
    "joined"
  ],
  [
    diagrams_gov_explore,
    diagrams_gov_dimensions,
    true,
    "all"
  ],
  [
    diagrams_universe_explore,
    diagrams_universe_dimensions,
    false,
    "all"
  ],
  [
    bigquery_block_explore,
    bigquery_block_dimensions,
    true,
    "all"
  ]
]

describe('Diagram generation', () => {
  test.each(cases)(
    'it can generate the expected diagram',
    (input, output, hiddenFields, fieldType) => {
      const inputExplore = JSON.parse(decodeURI(input))
      const generated = generateExploreDiagram(
        inputExplore,
        hiddenFields,
        fieldType
      )
      const testCase = JSON.parse(decodeURI(output))
      expect(generated).toEqual(testCase)
    }
  )
})

describe('generateModelDiagrams', () => {
  const basicExplore = JSON.parse(decodeURI(database_simple_view_explore))
  const basicOutput = JSON.parse(decodeURI(database_simple_view_output))
  const pollsExplore = JSON.parse(decodeURI(model_few_views_explore))
  const pollsOutput = JSON.parse(decodeURI(model_few_views_output))
  const details = { explores: [basicExplore, pollsExplore] }

  test('returns only the matching explore when exploreName is provided', () => {
    expect(basicExplore.name).not.toEqual(pollsExplore.name)
    const result = generateModelDiagrams(details, true, 'all', basicExplore.name)
    const expectedMinimap = generateMinimapDiagram(basicOutput)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      exploreName: basicExplore.name,
      modelName: basicExplore.model_name,
      diagramDict: basicOutput,
      minimapX: expectedMinimap.x,
      minimapY: expectedMinimap.y,
      minimapScale: expectedMinimap.scale,
      minimapDefault: expectedMinimap.default,
    })
  })

  test('returns diagrams for all explores when exploreName is omitted', () => {
    const result = generateModelDiagrams(details, true, 'all')

    expect(result.map((d) => d.exploreName)).toEqual([
      basicExplore.name,
      pollsExplore.name,
    ])
    expect(result[0].diagramDict).toEqual(basicOutput)
    expect(result[1].diagramDict).toEqual(pollsOutput)
  })

  test('returns an empty array when exploreName does not match any explore', () => {
    const result = generateModelDiagrams(
      details,
      true,
      'all',
      'non_existent_explore'
    )

    expect(result).toEqual([])
  })
})
