#!/bin/zsh
# zsh_example.sh - Showcase using Electrobun EasyDialogs from zsh on macOS

# Change to the repository root (one level above this examples/ directory) so ./electrobun_easydialogs resolves correctly
cd "$(dirname "$0")/.."

echo "=== Electrobun EasyDialogs zsh Integration Demo ==="

# 1. Info Dialog
echo "Launching info dialog..."
./electrobun_easydialogs --info \
             --title="System Notice" \
             --text="Starting the zsh integration demo. Modern UI dialogs will follow!" \
             --ok-label="Let's Start"

# 2. Question Dialog (Yes/No)
echo "Asking a yes/no question..."
./electrobun_easydialogs --question \
             --title="Diagnostic Check" \
             --text="Would you like to run macOS system diagnostics and print it to stdout?" \
             --ok-label="Run Diagnostics" \
             --cancel-label="Skip"

# Check exit code of the question dialog ($? is 0 for Yes, 1 for No/Cancel)
if [ $? -eq 0 ]; then
  echo "User selected Yes. Spawning diagnostic subprocess inside zsh..."
  
  # Run some local diagnostics commands
  OS_VERSION=$(sw_vers -productVersion)
  CPU_BRAND=$(sysctl -n machdep.cpu.brand_string)
  
  ./electrobun_easydialogs --info \
               --title="System Specs" \
               --text="macOS Version: $OS_VERSION\nCPU: $CPU_BRAND"
else
  echo "User skipped diagnostics."
fi

# 3. Entry Dialog (Text Input)
echo "Requesting text input..."
USER_INPUT=$(./electrobun_easydialogs --entry \
                          --title="Input Required" \
                          --text="Please enter a directory name to scan in your home folder:" \
                          --value="Downloads")

# Check exit code
if [ $? -eq 0 ] && [ -n "$USER_INPUT" ]; then
  TARGET_PATH="$HOME/$USER_INPUT"
  echo "User entered: $USER_INPUT (Resolves to: $TARGET_PATH)"
  
  if [ -d "$TARGET_PATH" ]; then
    FILE_COUNT=$(find "$TARGET_PATH" -maxdepth 1 | wc -l | tr -d ' ')
    ./electrobun_easydialogs --info \
                 --title="Folder Contents" \
                 --text="Found $FILE_COUNT items in '$TARGET_PATH'."
  else
    ./electrobun_easydialogs --error \
                 --title="Folder Not Found" \
                 --text="The directory '$TARGET_PATH' does not exist."
  fi
else
  echo "Text input cancelled."
fi

# 4. Scale Dialog (Slider)
echo "Requesting number input via slider..."
SLIDER_VALUE=$(./electrobun_easydialogs --scale \
                             --title="Performance Priority" \
                             --text="Set target CPU limit percentage for background processes:" \
                             --value=75 \
                             --min-value=10 \
                             --max-value=100)

if [ $? -eq 0 ]; then
  echo "User selected limit: $SLIDER_VALUE%"
else
  echo "Slider selection cancelled."
fi

# 5. Forms Dialog (Multiple Inputs)
echo "Opening configuration forms dialog..."
# We pass options to forms, including custom field accumulators
FORM_DATA=$(./electrobun_easydialogs --forms \
                         --title="Project Generator Settings" \
                         --text="Configure a new RAD microservice skeleton:" \
                         --add-entry="Project Name" \
                         --add-password="Admin Password" \
                         --add-combo="Primary DB" --combo-values="PostgreSQL,SQLite,MongoDB")

if [ $? -eq 0 ]; then
  # Parse the fields (values are separated by '|')
  # zsh parameter expansion to split values by '|' into an array
  IFS='|' read -rA FIELDS <<< "$FORM_DATA"
  
  PROJECT_NAME="${FIELDS[1]}"
  ADMIN_PASS="${FIELDS[2]}"
  DB_TYPE="${FIELDS[3]}"
  
  echo "Form Submitted:"
  echo " -> Project Name:  $PROJECT_NAME"
  echo " -> Admin Password: (length: ${#ADMIN_PASS})"
  echo " -> Database Type:  $DB_TYPE"
  
  # Trigger completion banner
  ./electrobun_easydialogs --info \
               --title="Project Setup" \
               --text="Successfully initialized configuration for '$PROJECT_NAME' using $DB_TYPE!"
else
  echo "Configuration form cancelled."
fi

echo "=== Demo Completed ==="
