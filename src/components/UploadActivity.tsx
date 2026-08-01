import {FileSelector} from "@/src/components/FileSelector";
import InfoDialog from "@/src/components/dialogs/InfoDialog";
import {useState} from "react";
import {uploadGpxActivities, UploadGpxStats} from "@/src/services/uploads";
import {fileToGpx} from "@/src/util/converters";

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
                throw new Error(
                    `Failed to parse GPX file "${file.name}": ${err instanceof Error ? err.message : err}`);
            }
        })
    );
}

export default function UploadActivity({label, multiple, callback, sx}: UploadActivityProps) {
    const [open, setOpen] = useState(false);

    async function uploadFiles(files: File[]) {
        // try {
            const collections = await parseGpxFiles(files);
            const data = await uploadGpxActivities(collections);
            console.log('uploadFiles', data);
            if (data.allIds.length === 0) {
                setOpen(true)
            } else {
                callback(data);
            }
        // } catch (e: Error) {
        //     console.error(e.message);
        //     setOpen(true);
        // }
    }

    return <>
        <FileSelector
            type={'gpx'}
            sx={sx}
            label={label}
            multiple={multiple}
            onFilesSelected={uploadFiles}/>
        <InfoDialog
            message="Uploaded file is corrupt or a duplicate. Try to upload another file."
            title="Cannot upload file"
            open={open}
            onClose={() => {
                setOpen(false);
            }}/>
    </>
}