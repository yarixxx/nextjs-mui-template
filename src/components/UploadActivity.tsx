import {FileSelector} from "@/src/components/FileSelector";
import InfoDialog from "@/src/components/dialogs/InfoDialog";
import {useState} from "react";
import {uploadGpxActivities, UploadGpxStats} from "@/src/services/uploads";
import {fileToGpx} from "@/src/util/converters";
import {Alert, Snackbar} from "@mui/material";

type UploadActivityProps = {
    label: string
    multiple: boolean
    sx: {}
    callback: (stats: UploadGpxStats) => void
};

async function parseGpxFiles(files: File[]) {
    return await Promise.all(
        files.map(async (file) => {
            try {
                return await fileToGpx(file);
            } catch (err) {
                console.error(`Failed to parse GPX file "${file.name}":`, err);
                throw new Error(
                    `Failed to parse GPX file "${file.name}": ${err instanceof Error ? err.message : err}`);
            }
        })
    );
}

export default function UploadActivity({label, multiple, callback, sx}: UploadActivityProps) {
    const [successMessage, setSuccessMessage] = useState("");
    const [fail, setFail] = useState(false);

    async function uploadFiles(files: File[]) {
        try {
            const collections = await parseGpxFiles(files);
            console.log('uploadGpxActivities, collections:', collections);
            const data = await uploadGpxActivities(collections);
            const uploadedCount = data.allIds.length;
            setSuccessMessage(
                `Uploaded ${uploadedCount} ${uploadedCount === 1 ? "activity" : "activities"} successfully!`
            );
            callback(data);
        } catch (e) {
            setFail(true);
            console.error(e);
        }
    }

    return <>
        <FileSelector
            type={'gpx'}
            sx={sx}
            label={label}
            multiple={multiple}
            onFilesSelected={uploadFiles}/>
        {fail && <InfoDialog
            message="Uploaded file(s) is corrupt or a duplicate. Try to upload another file."
            title="Cannot upload file(s)"
            open={fail}
            onClose={() => {
                setFail(false);
            }}/>} 
        <Snackbar
            open={Boolean(successMessage)}
            autoHideDuration={5000}
            onClose={() => setSuccessMessage("")}
            anchorOrigin={{vertical: "bottom", horizontal: "center"}}
        >
            <Alert
                severity="success"
                variant="filled"
                onClose={() => setSuccessMessage("")}
                sx={{width: "100%"}}
            >
                {successMessage}
            </Alert>
        </Snackbar>
    </>
}