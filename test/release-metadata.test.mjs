import test from 'node:test'
import assert from 'node:assert/strict'

import {
  formatGithubOutputs,
  parseReleaseVersion,
  validateReleaseMetadata,
} from '../scripts/release-metadata.mjs'

const dispatchOptions = {
  packageName: 'vite-plugin-airx',
  packageVersion: '0.10.0',
  inputVersion: '0.10.0',
  eventName: 'workflow_dispatch',
  ref: 'refs/heads/main',
  sha: 'abc123',
  tagSha: null,
  existingTagRefSha: null,
  npmPublished: false,
  releaseExists: false,
}

test('stable version uses latest dist-tag', () => {
  assert.deepEqual(parseReleaseVersion('0.10.0'), {
    version: '0.10.0',
    tag: 'v0.10.0',
    numeric: true,
    distTag: 'latest',
  })
})

test('prerelease version uses prerelease identifier as dist-tag', () => {
  assert.deepEqual(parseReleaseVersion('0.11.0-beta.2'), {
    version: '0.11.0-beta.2',
    tag: 'v0.11.0-beta.2',
    numeric: false,
    distTag: 'beta',
  })
})

test('invalid versions are rejected', () => {
  assert.throws(() => parseReleaseVersion('v0.10.0'), /Unsupported release version/)
  assert.throws(() => parseReleaseVersion('0.10'), /Unsupported release version/)
})

test('manual dispatch from main accepts the package version', () => {
  assert.deepEqual(validateReleaseMetadata(dispatchOptions), {
    packageName: 'vite-plugin-airx',
    packageFile: 'vite-plugin-airx-0.10.0.tgz',
    version: '0.10.0',
    tag: 'v0.10.0',
    numeric: true,
    distTag: 'latest',
    tagAction: 'create',
    existingTagRefSha: '',
  })
})

test('matching release event is accepted', () => {
  const metadata = validateReleaseMetadata({
    packageName: 'vite-plugin-airx',
    packageVersion: '0.10.0',
    eventName: 'release',
    ref: 'refs/tags/v0.10.0',
    sha: 'abc123',
    releaseEventTag: 'v0.10.0',
    tagSha: 'abc123',
    existingTagRefSha: 'abc123',
    releaseExists: true,
  })
  assert.equal(metadata.tag, 'v0.10.0')
})

test('manual dispatch outside main is rejected', () => {
  assert.throws(
    () => validateReleaseMetadata({ ...dispatchOptions, ref: 'refs/heads/dev' }),
    /must be dispatched from main/,
  )
})

test('input version must match package.json', () => {
  assert.throws(
    () => validateReleaseMetadata({ ...dispatchOptions, inputVersion: '0.9.0' }),
    /does not match package\.json version '0\.10\.0'/,
  )
})

test('release tag must match package.json', () => {
  assert.throws(
    () =>
      validateReleaseMetadata({
        packageName: 'vite-plugin-airx',
        packageVersion: '0.10.0',
        eventName: 'release',
        ref: 'refs/tags/v0.9.0',
        sha: 'abc123',
        releaseEventTag: 'v0.9.0',
        tagSha: 'abc123',
      }),
    /does not match package\.json tag 'v0\.10\.0'/,
  )
})

test('unpublished tag pointing to another commit can move safely', () => {
  assert.deepEqual(
    validateReleaseMetadata({
      ...dispatchOptions,
      tagSha: 'different',
      existingTagRefSha: 'tag-object',
    }),
    {
      packageName: 'vite-plugin-airx',
      packageFile: 'vite-plugin-airx-0.10.0.tgz',
      tagAction: 'move',
      existingTagRefSha: 'tag-object',
      version: '0.10.0',
      tag: 'v0.10.0',
      numeric: true,
      distTag: 'latest',
    },
  )
})

test('tag cannot move after npm publish', () => {
  assert.throws(
    () =>
      validateReleaseMetadata({
        ...dispatchOptions,
        tagSha: 'different',
        npmPublished: true,
      }),
    /cannot move it because npm already has this version/,
  )
})

test('tag cannot move after a GitHub Release exists', () => {
  assert.throws(
    () =>
      validateReleaseMetadata({
        ...dispatchOptions,
        tagSha: 'different',
        releaseExists: true,
      }),
    /cannot move it because a GitHub Release already exists/,
  )
})

test('existing tag on the release commit needs no update', () => {
  assert.equal(
    validateReleaseMetadata({
      ...dispatchOptions,
      tagSha: 'abc123',
      existingTagRefSha: 'tag-object',
    }).tagAction,
    'none',
  )
})

test('workflow outputs cover the complete release metadata', () => {
  const metadata = validateReleaseMetadata({
    ...dispatchOptions,
    packageVersion: '0.11.0-beta.2',
    inputVersion: '0.11.0-beta.2',
  })

  assert.equal(
    formatGithubOutputs(metadata),
    [
      'package_name=vite-plugin-airx',
      'version=0.11.0-beta.2',
      'tag=v0.11.0-beta.2',
      'dist_tag=beta',
      'prerelease=true',
      'package_file=vite-plugin-airx-0.11.0-beta.2.tgz',
      'tag_action=create',
      'existing_tag_ref_sha=',
      '',
    ].join('\n'),
  )
})
