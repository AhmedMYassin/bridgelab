import type { Lab } from '../src/types';
import { md } from './format';

export const buildLabs: Lab[] = [
  {
    id: 'build-cpp-undefined-reference',
    phase: 1,
    track: 'cpp',
    kind: 'build',
    title: 'Compiler succeeds, linker fails',
    scenario:
      'A small CMake project compiles `main.cpp`, but linking fails with `undefined reference to greet(std::string const&)`. The implementation exists in `greet.cpp`.',
    code: {
      language: 'cmake',
      content: `cmake_minimum_required(VERSION 3.20)
project(greeter LANGUAGES CXX)

add_executable(greeter main.cpp)`,
      caption: 'CMakeLists.txt (main.cpp includes greet.hpp and calls greet)',
    },
    prompt:
      'Is this a compiler error or a linker error? Which unit is missing from the build graph, and what is the difference between a declaration and a definition here?',
    modelAnswer: md(
      'The compiler translated `main.cpp` successfully: it saw the declaration of `greet` in `greet.hpp` and emitted a call with an unresolved external symbol reference. The linker then failed because no object file defines that symbol. `greet.cpp` is never compiled or linked because it is not part of a target.',
      '',
      '**Fix:** add `greet.cpp` to the executable (`add_executable(greeter main.cpp greet.cpp)`), or better—when the code is a reusable component—create a library target and link it using target usage requirements:',
      '',
      '```cmake\nadd_library(greeting STATIC greet.cpp)\ntarget_include_directories(greeting PUBLIC include)\nadd_executable(greeter main.cpp)\ntarget_link_libraries(greeter PRIVATE greeting)\n```',
      '',
      'The library target compiles `greet.cpp`, and the link edge brings in its object code and `PUBLIC` include path. A declaration tells the compiler a name and type exist; a definition provides the entity (function body, storage) that the linker/loader needs. Missing declaration → compile error; missing definition → link error (unless unused/inlined). Name mismatches (`extern "C"`, namespace, parameter types) can produce the same unresolved symbol even when the source “obviously” exists.',
    ),
    checklist: [
      'Was the failing stage compile, archive, link, or load?',
      'Is every source unit attached to some target?',
      'Do declaration and definition agree on namespace/linkage/types?',
      'Does the dependency edge exist with the right visibility?',
    ],
    tags: ['cmake', 'linker', 'build', 'targets'],
    minutes: 8,
    references: [
      { label: 'CMake: add_executable', url: 'https://cmake.org/cmake/help/latest/command/add_executable.html' },
      { label: 'cmake-buildsystem: targets', url: 'https://cmake.org/cmake/help/latest/manual/cmake-buildsystem.7.html' },
    ],
  },
  {
    id: 'build-cpp-usage-requirements',
    phase: 7,
    track: 'cpp',
    kind: 'build',
    title: 'The header that works in the library but not in its consumer',
    scenario:
      'A geometry library compiles. An application links it and includes its public header, but compilation fails because a type included by `geo/shape.hpp` cannot be found.',
    code: {
      language: 'text',
      content: `CMakeLists.txt (library)
-------------------------
add_library(geo STATIC geo.cpp)
target_include_directories(geo PRIVATE
    \${CMAKE_CURRENT_SOURCE_DIR}/include
)

include/geo/shape.hpp
----------------------
#pragma once
#include </* ... */ detail/point.hpp>   // another header under include/

app/CMakeLists.txt
------------------
add_executable(app main.cpp)
target_link_libraries(app PRIVATE geo)`,
      caption: 'Directory layout: include/geo/shape.hpp and include/detail/point.hpp',
    },
    prompt:
      'Why does this fail only when compiling the application, and what is the correct CMake visibility keyword? What if only `geo.cpp` needed a private implementation header, not consumers?',
    modelAnswer: md(
      '`PRIVATE` include directories are used only while compiling the `geo` target. The generated usage requirements passed to consumers do not include `include/`. `geo` itself sees `include/geo/...`, but `app` compiles `#include <geo/shape.hpp>` and then `shape.hpp` includes another header under `include/`, which `app`’s compiler cannot find.',
      '',
      '**Fix:** the public headers are part of the library’s interface, so consumers need the include directory unless the installed layout is arranged differently:',
      '',
      '```cmake\ntarget_include_directories(geo PUBLIC\n    $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>\n    $<INSTALL_INTERFACE:include>\n)\n```',
      '',
      'Use `PUBLIC` when both the target and its consumers need the requirement; `INTERFACE` when only consumers need it (for example, a header-only library); `PRIVATE` for headers used only by the implementation. Generator expressions separate the build tree from the install/export layout. If a public header only forward-declares types, the include may not be required at all—but the dependency still belongs in the API design intentionally.',
    ),
    checklist: [
      'Does a public header include this path/type?',
      'Is the include directory needed for building the target, its consumers, or both?',
      'Does the install/export interface use relocatable paths?',
      'Are private implementation headers kept out of the public include tree?',
    ],
    tags: ['cmake', 'usage-requirements', 'packaging', 'build'],
    minutes: 9,
    references: [
      { label: 'CMake: target_include_directories', url: 'https://cmake.org/cmake/help/latest/command/target_include_directories.html' },
      { label: 'CMake: INTERFACE/PUBLIC/PRIVATE', url: 'https://cmake.org/cmake/help/latest/manual/cmake-buildsystem.7.html#transitive-usage-requirements' },
    ],
  },
  {
    id: 'build-cargo-gated-feature',
    phase: 7,
    track: 'rust',
    kind: 'build',
    title: 'The crate that only builds with its feature enabled',
    scenario:
      '`cargo test` fails with “unresolved import `serde`,” but `cargo test --features json` passes. The optional dependency and feature are declared in `Cargo.toml`, and the code uses `serde` unconditionally.',
    code: {
      language: 'toml',
      content: `[package]
name = "catalog"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1", features = ["derive"], optional = true }

[features]
default = []
json = ["dep:serde"]`,
      caption: 'Cargo.toml',
    },
    prompt:
      'Why does the default build fail even though the dependency is declared? What is the narrowest correct fix in the Rust source, and what two Cargo commands should verify the feature contract?',
    modelAnswer: md(
      '`optional = true` makes `serde` exist only when a feature enables it (`json = ["dep:serde"]`). The feature is not in `default`, so a plain `cargo test` compiles without `serde`, while the source imports and uses it unconditionally. Cargo feature flags affect compilation of the crate but do not magically satisfy imports when disabled.',
      '',
      '**Fix:** gate every item that depends on `serde` with the same condition, or make the feature non-optional/default if it is truly required. For example:',
      '',
      '```rust\n#[cfg(feature = "json")]\nmod json;\n\n#[cfg(feature = "json")]\npub use json::{to_json, from_json};\n```',
      '',
      'and inside `json.rs`, use `serde`. Ensure public API that mentions feature-gated types is also gated so docs and consumers see a coherent API.',
      '',
      '**Verify both states:** `cargo test --no-default-features` and `cargo test --all-features` (plus `cargo check --no-default-features`, and for a library, documenting feature flags with `#[cfg_attr(docsrs, doc(cfg(...)))]` if desired). Features should be additive for downstream crates; make the contract explicit in `Cargo.toml` and README. The analogous C/C++ failure is code using a symbol guarded by a macro while the include/define is missing for that configuration.',
    ),
    checklist: [
      'Is the optional dependency enabled by every feature path that needs it?',
      'Is every import/impl/API item referencing it gated identically?',
      'Do default and no-default builds both pass?',
      'Could downstream feature unification enable this safely?',
    ],
    tags: ['cargo', 'features', 'build', 'cfg'],
    minutes: 9,
    references: [
      { label: 'Cargo Book: features', url: 'https://doc.rust-lang.org/cargo/reference/features.html' },
      { label: 'Rust Reference: conditional compilation', url: 'https://doc.rust-lang.org/reference/conditional-compilation.html' },
    ],
  },
  {
    id: 'build-cpp-abi-mismatch',
    phase: 7,
    track: 'shared',
    kind: 'build',
    title: 'Linked, loaded, and subtly incompatible',
    scenario:
      'An application links a prebuilt C++ shared library. The release app fails to resolve some standard-library symbols; a debug configuration compiles the app with `_GLIBCXX_DEBUG` and crashes when passing a `std::string` into the library. The CMake glue looks minimal.',
    code: {
      language: 'text',
      content: `engine/CMakeLists.txt (prebuilt configuration)
-------------------------------------------
# Built with: GCC 13, -O2, libstdc++ (no debug mode), C++20
add_library(engine SHARED engine.cpp)
target_compile_features(engine PUBLIC cxx_std_20)

app/CMakeLists.txt
------------------
add_executable(app main.cpp)
target_compile_definitions(app PRIVATE _GLIBCXX_DEBUG)
target_compile_features(app PRIVATE cxx_std_17)
target_link_libraries(app PRIVATE engine)`,
      caption: 'Both targets link; failure appears at link or when standard-library objects cross the boundary',
    },
    prompt:
      'Why are “linked successfully” and “ABI compatible” different claims here? Identify at least three mismatches, and describe the boundary design you would choose if the library must be distributed as a binary.',
    modelAnswer: md(
      'Linking resolves symbol names and relocations; it does not prove that both sides agree on the ABI and object representation. Here the app uses C++17 while the library advertises C++20 publicly (the consumer may not get C++20 required features; mixed modes can change inline/ABI-visible details). More seriously, `_GLIBCXX_DEBUG` changes libstdc++ container/string iterator and object representations and names; a debug-mode `std::string` is not layout- or ABI-compatible with the normal library. Even the same C++ standard is insufficient if compiler, standard library, debug/release runtime, exception/RTTI flags, or `_GLIBCXX_USE_CXX11_ABI` differ.',
      '',
      '**Fix options:** build app and library together in one consistent configuration (compiler, standard, stdlib, debug mode, runtime flags) using exported CMake targets/package config; or, if binary distribution must decouple them, expose a stable C ABI boundary: `extern "C"` functions, opaque handles, C-compatible structs, explicit create/destroy functions, status-code errors, no STL types or exceptions crossing. PIMPL can keep a C++ source API stable but still does not make the C++ ABI portable across arbitrary compilers/configurations.',
      '',
      'Also verify at load time which shared libraries are resolved (`ldd`, loader diagnostics) and test in the exact deployment configuration. A clean rebuild plus a single toolchain/package configuration is the fastest first diagnosis.',
    ),
    checklist: [
      'Are compiler, standard library, C++ standard, and debug/release runtime identical?',
      'Are `_GLIBCXX_DEBUG` or other ABI-changing macros consistent across all targets?',
      'Does a binary boundary use an ABI-stable C interface?',
      'Are the actual loaded shared libraries the ones you tested with?',
    ],
    tags: ['abi', 'cmake', 'dependencies', 'libraries'],
    minutes: 10,
    references: [
      { label: 'C++ Core Guidelines: ABI', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-abi' },
      { label: 'libstdc++ debug mode', url: 'https://gcc.gnu.org/onlinedocs/libstdc++/manual/debug_mode.html' },
    ],
  },
];
