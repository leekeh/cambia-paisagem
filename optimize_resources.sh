#!/usr/bin/env bash
#
# Created by André Carvalho on 29th April 2025
# Last modified: 1st April 2026
#
# A simple script to compress all the mock environment images, so they are lighter in size and take less time to load
#
readonly SCRIPT_DIRECTORY="$(cd "$(dirname "${BASH_SOURCE[0]}")" &> /dev/null && pwd)"
readonly DIRECTORIES=(
	"$SCRIPT_DIRECTORY/src/assets/images"
	"$SCRIPT_DIRECTORY/src/assets/images/evora"
	"$SCRIPT_DIRECTORY/src/assets/images/fado"
	"$SCRIPT_DIRECTORY/src/assets/images/lisbon-highlights"
	"$SCRIPT_DIRECTORY/src/assets/images/lisbon-sunset"
	"$SCRIPT_DIRECTORY/src/assets/images/obidos"
	"$SCRIPT_DIRECTORY/src/assets/images/rebelde"
	"$SCRIPT_DIRECTORY/src/assets/images/royal"
	"$SCRIPT_DIRECTORY/src/assets/images/setubal"
	"$SCRIPT_DIRECTORY/src/assets/images/sintra"
	"$SCRIPT_DIRECTORY/src/assets/images/fatima"
)
readonly QUALITY="95"
readonly MAX_DIMENSION="1024"
readonly OUTPUT_FORMAT="webp"
readonly FORMATS_TO_PROCESS=(
    "png"
    "jpg"
	"avif"
)
readonly RED='\033[1;31m'
readonly GREEN='\033[1;32m'
readonly RESET='\033[0m'

if ! [[ -x "$(command -v "mogrify")" ]]; then
	echo -e "\n❌ ${RED} \"ImageMagick\" couldnt be found. Please be sure its included in your PATH environment variable!${RESET}"
	exit 1
fi

function spinner() {
    local pid="$1"
    local delay=0.1
    local characters='⣷⣯⣟⡿⢿⣻⣽⣾'
    local index=0

    while [ "$(ps a | awk '{print $1}' | grep $pid)" ]; do
        index=$(( (index+1) % 8 ))
        printf "\r${characters:$index:1} Running..."
        sleep "$delay"
    done
}

function process_image() {
	local file="$1"
	local format="$2"
	local width="$(identify -format "%w" "$file" 2> /dev/null)"
	local height="$(identify -format "%h" "$file" 2> /dev/null)"
	local scale="-1"

	if [[ "$width" -gt "$MAX_DIMENSION" || "$height" -gt "$MAX_DIMENSION" ]]; then
		if [[ "$width" -gt "$height" ]]; then
			scale="${MAX_DIMENSION}x>"
		else
			scale="x${MAX_DIMENSION}>"
		fi
	fi

	if [[ "$scale" != "-1" ]]; then
		mogrify -format "$OUTPUT_FORMAT" -quality "$QUALITY" -resize "$scale" "$file" || return 1
	else
		mogrify -format "$OUTPUT_FORMAT" -quality "$QUALITY" "$file" || return 1
	fi

	if [[ "$format" != "$OUTPUT_FORMAT" ]]; then
		rm -f "$file" &> /dev/null
	fi

	local directory="$(dirname "$file")"
	local transformedFile="${file%.*}.$OUTPUT_FORMAT"
	local renamedFile="$directory/$(basename "$transformedFile" | tr '[:upper:]' '[:lower:]' | tr ' ' '_' | tr '-' '_')"

	if [[ "$transformedFile" != "$renamedFile" ]]; then
		mv "$transformedFile" "$renamedFile" &> /dev/null
	fi
}

function main() {
	local failed=0
	for directory in "${DIRECTORIES[@]}"; do
		if [[ -d "$directory" ]]; then
			for format in "${FORMATS_TO_PROCESS[@]}"; do
				while IFS= read -r -d '' file; do
					if ! process_image "$file" "$format"; then
						echo -e "\n❌ ${RED} Could not convert $file. The original is kept.${RESET}"
						failed=1
					fi
				done < <(find "$directory" -maxdepth 1 -type f -name "*.$format" -print0)
			done
		fi
	done
	return "$failed"
}

echo ""
(main) &
pid="$!"
spinner "$pid"
wait $pid || exit 1

printf "\r✅ ${GREEN} Done!${RESET}"
