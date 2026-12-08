# Test fixture: loads untrusted YAML with the full loader (PyYAML 5.3).
import sys
import yaml

def load_config(text):
    return yaml.load(text, Loader=yaml.FullLoader)

if __name__ == "__main__":
    print(load_config(sys.stdin.read()))
