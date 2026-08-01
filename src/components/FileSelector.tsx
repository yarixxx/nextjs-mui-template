import {useRef} from "react";
import Box from "@mui/material/Box";
import Button from '@mui/material/Button';

interface FileSelectorProps {
    onFilesSelected: (files: File[]) => void;
    sx?: {}
    type: string;
    label: string;
    multiple: boolean
}

export function FileSelector({
                                 onFilesSelected,
                                 sx,
                                 type,
                                 label,
                                 multiple = false
                             }: FileSelectorProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        if (event.target.files) {
            onFilesSelected(Array.from(event.target.files));

            // optional: reset input so selecting same file again triggers change
            event.target.value = '';
        }
    };

    return (
        <Box>
            <input
                ref={fileInputRef}
                type="file"
                accept={type}
                multiple={multiple}
                onChange={handleFileChange}
                style={{display: "none"}}
            />

            <Button
                variant="contained"
                sx={sx}
                onClick={() => fileInputRef.current?.click()}
            >
                {label}
            </Button>
        </Box>
    );
}