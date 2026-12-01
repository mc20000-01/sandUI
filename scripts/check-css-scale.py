#!/usr/bin/env python3
"""Check CSS spacing and radius values against the sandUI scale.

Guidelines:
  Spacing (padding, margin, gap, inset and offsets) uses px values from:
    0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96
  Radius uses:
    0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 24, 999px, 50%, 100%
  Negative spacing is allowed for resets and offsets when the absolute value is on the scale.
  calc(), var(), env() and other dynamic values are accepted because they are token-based.
  Elements that wrap other elements use the shared container padding token:
    --sand-space-card = 20px (the StatTile padding)

The checker scans CSS declarations, inline style attributes/objects and Tailwind
utility classes in JS/HTML. Container selectors must declare the shared padding
token. It exits non-zero when a value is off-scale or a container is under-padded.
"""
import argparse
import json
import re
import sys
from pathlib import Path

SPACING_PROPS = {
    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'gap', 'row-gap', 'column-gap', 'inset', 'inset-x', 'inset-y',
    'top', 'right', 'bottom', 'left',
}
RADIUS_PROPS = {
    'border-radius', 'border-top-left-radius', 'border-top-right-radius',
    'border-bottom-right-radius', 'border-bottom-left-radius',
}
NEGATIVE_OK = {
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'inset', 'inset-x', 'inset-y', 'top', 'right', 'bottom', 'left',
}

SPACING_SCALE = [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96]
RADIUS_SCALE = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 24, 999]
RADIUS_PERCENT_OK = {0, 50, 100}

CONTAINER_PADDING = 20
CONTAINER_TOKEN = 'var(--sand-space-card)'
CONTAINER_SELECTORS = {'.sand-card', '.sand-stat-tile', '.sand-gallery-card'}
CONTAINER_PADDING_VALUES = {str(CONTAINER_PADDING) + 'px', CONTAINER_TOKEN}

TAILWIND_SPACING = {
    '0': 0, 'px': 1, '0.5': 2, '1': 4, '1.5': 6, '2': 8, '2.5': 10,
    '3': 12, '3.5': 14, '4': 16, '5': 20, '6': 24, '7': 28, '8': 32,
    '9': 36, '10': 40, '11': 44, '12': 48, '14': 56, '16': 64,
    '20': 80, '24': 96,
}
TAILWIND_SPACING_PREFIXES = sorted([
    'padding', 'p', 'px', 'py', 'pt', 'pr', 'pb', 'pl',
    'margin', 'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml',
    'gap', 'gap-x', 'gap-y', 'space-x', 'space-y',
    'inset', 'inset-x', 'inset-y', 'top', 'right', 'bottom', 'left',
], key=len, reverse=True)
TAILWIND_RADIUS = {
    'none': 0, 'sm': 2, '': 4, 'md': 6, 'lg': 8, 'xl': 12,
    '2xl': 16, '3xl': 24, 'full': 999,
}

DECLARATION_RE = re.compile(r'([-\w]+)\s*:\s*([^;{},]+)')
NUMBER_RE = re.compile(r'(-?\d+(?:\.\d+)?)(px|rem|em|%)?')
DYNAMIC_RE = re.compile(r'\b(?:var|calc|env|clamp|min|max)\s*\(', re.I)
COMMENT_RE = re.compile(r'/\*.*?\*/', re.S)
CSS_RULE_RE = re.compile(r'([^{}]+)\{([^{}]*)\}')


def strip_comments(text):
    def blank(match):
        return re.sub(r'[^\n]', ' ', match.group(0))
    return COMMENT_RE.sub(blank, text)


def normalize_prop(prop):
    prop = prop.strip()
    prop = re.sub(r'([a-z0-9])([A-Z])', r'\1-\2', prop)
    return prop.lower()


def nearest(scale, value):
    return min(scale, key=lambda item: abs(item - abs(value)))


def line_at(text, index):
    return text.count('\n', 0, index) + 1


def check_declaration(prop, raw_value, path, line, source, violations):
    value = raw_value.strip()
    if not value or DYNAMIC_RE.search(value):
        return
    if value.lower() in {'auto', 'inherit', 'initial', 'unset', 'revert', 'normal', 'none'}:
        return
    is_radius = prop in RADIUS_PROPS
    if not is_radius and prop not in SPACING_PROPS:
        return
    scale = RADIUS_SCALE if is_radius else SPACING_SCALE
    kind = 'radius' if is_radius else 'spacing'
    for match in NUMBER_RE.finditer(value):
        number = float(match.group(1))
        unit = match.group(2)
        token = match.group(0)
        if unit == '%':
            if is_radius:
                if number not in RADIUS_PERCENT_OK:
                    violations.append(make_violation(path, line, prop, token, kind,
                                                     str(nearest([0, 50, 100], number)) + '%', source))
            elif number != 0 and prop not in {'top', 'right', 'bottom', 'left', 'inset', 'inset-x', 'inset-y'}:
                violations.append(make_violation(path, line, prop, token, kind,
                                                 str(nearest(scale, number)) + 'px', source))
            continue
        if unit in {'rem', 'em'}:
            number *= 16
            token = str(int(number)) + 'px' if abs(number - round(number)) < 1e-9 else str(number) + 'px'
        if number < 0 and prop not in NEGATIVE_OK:
            violations.append(make_violation(path, line, prop, match.group(0), kind,
                                             str(nearest(scale, number)) + 'px', source))
            continue
        absolute = abs(number)
        # A fractional pixel value is off-scale even when rounding lands on a
        # token; e.g. 4.4px must not silently pass as 4px.
        if abs(absolute - round(absolute)) >= 1e-9 or round(absolute) not in scale:
            violations.append(make_violation(path, line, prop, match.group(0), kind,
                                             str(nearest(scale, absolute)) + 'px', source))


def make_violation(path, line, prop, value, kind, suggest, source):
    return {
        'file': str(path), 'line': int(line), 'property': str(prop),
        'value': str(value), 'kind': str(kind), 'suggest': str(suggest),
        'source': str(source or ''),
    }


def container_padding_ok(value):
    parts = re.sub(r'\s+', ' ', value.strip().lower()).split()
    return bool(parts) and all(part in CONTAINER_PADDING_VALUES for part in parts)


def check_container_padding(text, path, violations):
    for match in CSS_RULE_RE.finditer(text):
        selector_text = match.group(1).strip()
        if not selector_text or selector_text.startswith('@'):
            continue
        declarations = {}
        for declaration in DECLARATION_RE.finditer(match.group(2)):
            declarations[normalize_prop(declaration.group(1))] = declaration.group(2).strip()
        for selector in selector_text.split(','):
            base = selector.strip().split('::', 1)[0].split(':', 1)[0].strip()
            if base not in CONTAINER_SELECTORS:
                continue
            padding = declarations.get('padding')
            if padding is None or not container_padding_ok(padding):
                violations.append(make_violation(path, line_at(text, match.start()), base,
                                                 padding or 'missing', 'container',
                                                 CONTAINER_TOKEN, 'container-padding'))


def check_text(text, path, violations, scan_tailwind=True, is_css=False):
    clean = strip_comments(text)
    if is_css:
        check_container_padding(clean, path, violations)
    for match in DECLARATION_RE.finditer(clean):
        prop = normalize_prop(match.group(1))
        if prop in SPACING_PROPS or prop in RADIUS_PROPS:
            check_declaration(prop, match.group(2), path, line_at(clean, match.start()), 'declaration', violations)
    if not scan_tailwind:
        return
    for token_match in re.finditer(r'(?<![A-Za-z0-9_-])([A-Za-z][\w:/\[\].-]*)', clean):
        token = token_match.group(0)
        base = token.split(':')[-1]
        negative = base.startswith('-')
        if negative:
            base = base[1:]
        line = line_at(clean, token_match.start())
        if base.startswith('rounded'):
            suffix = base[len('rounded'):]
            if suffix.startswith(('-t', '-r', '-b', '-l')):
                suffix = re.sub(r'^(-[trbl])+', '', suffix)
            key = suffix.lstrip('-')
            if key.startswith('[') and key.endswith(']'):
                key = key[1:-1]
            radius = None
            percent = False
            if key in TAILWIND_RADIUS:
                radius = TAILWIND_RADIUS[key]
            elif re.fullmatch(r'(?:\d+(?:\.\d+)?(?:px|rem|%)|full)', key):
                if key == 'full':
                    radius = 999
                elif key.endswith('%'):
                    radius = float(key[:-1])
                    percent = True
                elif key.endswith('rem'):
                    radius = float(key[:-3]) * 16
                else:
                    radius = float(key[:-2])
            if radius is not None:
                allowed = [0, 50, 100] if percent else RADIUS_SCALE
                suggest = str(nearest(allowed, radius)) + ('%' if percent else 'px')
                if abs(radius - round(radius)) >= 1e-9 or round(radius) not in allowed:
                    violations.append(make_violation(path, line, token, key or 'default', 'radius',
                                                     suggest, 'tailwind'))
            continue
        matched_prefix = next((prefix for prefix in TAILWIND_SPACING_PREFIXES if base.startswith(prefix + '-')), None)
        if not matched_prefix:
            continue
        key = base[len(matched_prefix) + 1:]
        if key.startswith('[') and key.endswith(']'):
            key = key[1:-1]
            if not re.fullmatch(r'-?\d+(?:\.\d+)?(?:px|rem)', key):
                continue
            value = abs(float(key[:-2])) * (16 if key.endswith('rem') else 1)
        elif key in TAILWIND_SPACING:
            value = TAILWIND_SPACING[key]
        else:
            continue
        if abs(value - round(value)) >= 1e-9 or round(value) not in SPACING_SCALE:
            violations.append(make_violation(path, line, token, key, 'spacing',
                                             str(nearest(SPACING_SCALE, value)) + 'px', 'tailwind'))


def collect_files(root, include_source):
    # tailwind.generated.css is build output; checking its minified rem values
    # against the hand-written px scale produces only false positives.
    paths = [path for path in sorted(root.glob('**/*.css'))
             if path.name != 'tailwind.generated.css']
    if include_source:
        paths += sorted(root.glob('assets/**/*.js'))
        paths += sorted(root.glob('assets/**/*.html'))
        paths += [path for path in root.glob('*.html') if path.name != 'demo.html']
    return sorted(set(paths))


def main():
    parser = argparse.ArgumentParser(description='Check sandUI CSS spacing and radius scale.')
    parser.add_argument('paths', nargs='*', help='Files to check. Defaults to project CSS/JS/HTML.')
    parser.add_argument('--no-source', action='store_true', help='Only check CSS files.')
    parser.add_argument('--no-tailwind', action='store_true', help='Skip Tailwind utility classes.')
    parser.add_argument('--json', action='store_true', help='Output violations as JSON.')
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    violations = []

    def relative(path):
        try:
            resolved = path.resolve()
            if resolved.is_relative_to(root):
                return resolved.relative_to(root).as_posix()
        except (OSError, ValueError):
            pass
        return path.as_posix()

    if args.paths:
        selected = []
        for item in args.paths:
            path = Path(item)
            if not path.exists():
                violations.append(make_violation(relative(path), 0, item, 'missing', 'path',
                                                 'existing file or directory', 'input'))
                continue
            if path.is_dir():
                selected.extend(collect_files(path, not args.no_source))
            else:
                selected.append(path)
    else:
        selected = collect_files(root, not args.no_source)

    for path in sorted(set(selected), key=lambda item: item.as_posix()):
        try:
            text = path.read_text(encoding='utf-8')
        except (OSError, UnicodeError) as err:
            violations.append(make_violation(relative(path), 0, str(err), 'unreadable', 'read',
                                             'a readable UTF-8 file', 'input'))
            continue
        check_text(text, relative(path), violations, scan_tailwind=not args.no_tailwind,
                   is_css=path.suffix == '.css')

    unique = []
    seen = set()
    for item in sorted(violations, key=lambda item: (item['file'], item['line'], item['kind'],
                                                     item['property'], item['value'], item['source'])):
        key = (item['file'], item['line'], item['property'], item['value'], item['kind'], item['source'])
        if key not in seen:
            seen.add(key)
            unique.append(item)

    if args.json:
        print(json.dumps(unique, indent=2, sort_keys=True))
        return 1 if unique else 0

    if not unique:
        print('CSS scale ok: spacing and radius values follow the sandUI guidelines.')
        return 0

    print('CSS scale check failed: ' + str(len(unique)) + ' value(s) off-scale.')
    for item in unique:
        row = dict(item)
        row['source_label'] = ' (' + item['source'] + ')' if item.get('source') else ''
        print('  {file}:{line} {property}: {value} -> use {suggest}{source_label}'.format(**row))
    return 1


if __name__ == '__main__':
    sys.exit(main())
