import axios from 'axios';
import { useState, useEffect, useRef } from 'react';
import bgimg from "./bgimg.jpg";

function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const fileref = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<any | null>(null);
  const [Editfile, setEditfile] = useState<any | null>(null);
  const [Editdescription, setEditdescription] = useState("");
  const [Editfilename, setEditfilename] = useState("");

  const fetchFiles = () => {
    axios.get("https://render-backend-1nl3.onrender.com/db-files")
      .then(res => setUploadedFiles(res.data))
      .catch(err => console.error("Fetch files error:", err));
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  }

  const handleUpload = async () => {
    if (!file || !description.trim()) {
      alert("Please select a file and enter a description.");
      return;
    }

    const formdata = new FormData();
    formdata.append("file", file);
    formdata.append("description", description);

    try {
      setLoading(true);
      await axios.post("https://render-backend-1nl3.onrender.com/upload", formdata, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Upload successful!");
      setFile(null);
      if (fileref.current) fileref.current.value = "";
      setDescription("");
      fetchFiles();
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed!");
    } finally {
      setLoading(false);
    }
  };

  const handledelete = async (filename: string) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this " + filename + " file?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`https://render-backend-1nl3.onrender.com/delete/${filename}`);
      alert("File deleted successfully!");
      fetchFiles();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete file. Please try again.");
    }
  };

  const handleupdate = async () => {
    if (!Editfile) return;

    const newName = Editfilename.trim();
    const newDescription = Editdescription.trim();

    if (!newName) {
      alert("Filename cannot be empty!");
      return;
    }

    try {
      await axios.put(`https://render-backend-1nl3.onrender.com/update/${Editfile.filename}/${newName}/${newDescription}`);
      alert("File updated successfully!");
      setEditfile(null);
      setEditfilename("");
      setEditdescription("");
      fetchFiles();
    } catch (err) {
      console.error("Update error:", err);
      alert("Failed to update file. Please try again.");
    }
  };

  return (
    <div style={{ backgroundImage: `url(${bgimg})` }} className="min-h-screen text-center flex flex-col items-center p-10 space-y-8">
      <div className='flex items-center justify-center'>
        <img className="w-8 h-8 rounded-lg" src="https://www.citypng.com/public/uploads/preview/download-file-manager-illustration-icon-png-701751695035296ags1mlxc5v.png" alt="Files" />
        <h1 className='text-white font-bold font-mono text-xl pl-4'>File Upload</h1>
      </div>

      <div className="w-3/12 bg-transparent border-2 border-violet-500 rounded-lg items-center justify-center p-5">
        <div className='flex pb-4 items-center justify-center'>
          <h1 className='text-white font-bold font-mono text-lg pl-4 text-violet-500'>Upload Your File...</h1>
        </div>
        <div className='flex justify-center'>
          <input ref={fileref} type="file" onChange={handleFileChange} className="block text-sm text-white font-bold file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-200 font-mono" />
        </div>
        <br />
        <div>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter Description" className="text-white placeholder:italic placeholder:text-slate-400 block bg-transparent w-full border-2 border-blue-500 rounded-md py-1 pl-4 shadow-sm focus:outline-none focus:ring focus:ring-sky-500 sm:text-sm"/>
        </div>
        <br />
        <button onClick={handleUpload} className="border-2 border-green-500 pl-5 pr-5 p-2 font-mono font-bold rounded-lg text-white hover:bg-green-600 active:bg-violet-700 focus:outline-none focus:ring focus:ring-violet-300">
          {loading ? "Loading..." : "Send"}
        </button>
      </div>

      <div className="bg-transparent w-2/4 rounded-lg p-5 text-blue-500 shadow border-2 border-violet-500">
        <h2 className="text-xl font-bold mb-4 text-white font-mono"><i className="fa-solid fa-folder text-yellow-400 pr-5"></i>Uploaded Files</h2>
        {uploadedFiles.length === 0 ? (
          <p>No files uploaded yet.</p>
        ) : (
          <ul className="p-2">
            <table className="border-collapse w-full text-left">
              <thead className='border-collapse border-b pb-2'>
                <tr className='font-semibold font-mono text-lg text-white'>
                  <th><i className="fa-solid fa-file text-yellow-500"></i> File Name</th>
                  <th className='text-red-600'><i className="fa-solid fa-trash"></i> Delete</th>
                  <th className='text-blue-500'><i className="fa-solid fa-pen-to-square"></i> Update</th>
                  <th className='text-green-500'><i className="fa-solid fa-pen-to-square"></i> Details</th>
                </tr>
              </thead>
              {uploadedFiles.map((f, index) => (
                <tbody key={index} className='border-collapse font-semibold font-mono text-md select-none'>
                  <tr className='border-b pb-2'>
                    <td className='p-2'>
                      <p className="font-semibold font-mono text-md text-blue-500">{f.filename.split(".")[0]}</p>
                      <p className="text-sm text-left text-gray-600 font-mono">{(f.size / (1024*1024)).toFixed(2)} MB</p>
                    </td>
                    <td>
                      <a onClick={() => handledelete(f.filename)} className="mr-5 pl-3 text-gray-400 hover:text-red-500">Delete</a>
                    </td>
                    <td>
                      <a onClick={() => {setEditfile(f); setEditfilename(f.filename.split(".")[0]); setEditdescription(f.description);}} className="mr-5 pl-3 text-gray-400 hover:text-blue-500 select-auto">Edit</a>
                    </td>
                    <td>
                      <a onClick={() => setSelectedFile(f)} className="mr-5 pl-3 text-gray-400 hover:text-green-500 select-auto">View</a>
                    </td>
                  </tr>
                </tbody>
              ))}
            </table>

            {/* Update Modal */}
            {Editfile && (
              <div className="fixed inset-0 bg-black backdrop-blur-sm bg-black/30 flex items-center justify-center transition-opacity duration-2000">
                <div className="bg-gray-900 p-6 rounded-2xl shadow-lg w-2/5 transform scale-95 transition-all duration-2000 ease-out">
                  <h2 className="font-mono font-bold mb-6 text-white text-xl">Update File</h2>
                  <table className="w-full text-sm text-gray-300 border-separate border-spacing-y-2 flex justify-center">
                    <tbody className='text-left'>
                      <tr>
                        <td className="font-semibold pr-4 text-white text-lg font-mono">Filename</td>
                        <td>
                          <input defaultValue={Editfile.filename} type="text" value={Editfilename} onChange={(e) => setEditfilename(e.target.value)} placeholder="Enter File Name" className="text-white placeholder:italic placeholder:text-slate-400 block bg-transparent w-full border-2 border-blue-500 rounded-md py-1 pl-4 shadow-sm focus:outline-none focus:ring-sky-500 sm:text-sm"/>
                        </td>
                      </tr>
                      <tr>
                        <td className="font-semibold pr-4 text-white text-lg font-mono">Description</td>
                        <td>
                          <input type="text" value={Editdescription} onChange={(e) => setEditdescription(e.target.value)} placeholder="Enter Description" className="text-white placeholder:italic placeholder:text-slate-400 block bg-transparent w-full border-2 border-blue-500 rounded-md py-1 pl-4 shadow-sm focus:outline-none focus:ring-sky-500 sm:text-sm"/>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="mt-6 flex justify-end">
                    <button onClick={() => setEditfile(null)} className="border-2 border-red-500 pl-5 pr-5 p-2 font-mono font-bold rounded-lg text-white hover:bg-red-600 active:bg-red-700 focus:outline-none focus:ring focus:ring-violet-300 transition-all mr-3">Close</button>
                    <button onClick={handleupdate} className='border-2 border-violet-500 pl-5 pr-5 p-2 font-mono font-bold rounded-lg text-white hover:bg-violet-600 active:bg-violet-700 focus:outline-none focus:ring focus:ring-violet-300'>Edit</button>
                  </div>
                </div>
              </div>
            )}

            {/* View Modal */}
            {selectedFile && (
              <div className="fixed inset-0 bg-black backdrop-blur-sm bg-black/30 flex items-center justify-center transition-opacity duration-2000">
                <div className="bg-gray-900 p-6 rounded-2xl shadow-lg w-2/5 transform scale-95 transition-all duration-2000 ease-out">
                  <h2 className="font-mono font-bold mb-6 text-white text-xl">File Details</h2>
                  <table className="w-full text-sm text-gray-300 border-separate border-spacing-y-2 flex justify-center">
                    <tbody className='text-left'>
                      <tr>
                        <td className="font-semibold pr-4 text-white text-lg font-mono">Filename</td>
                        <td className='text-base font-mono'>: {selectedFile.filename}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold pr-4 text-white text-lg font-mono">Size</td>
                        <td className='text-base font-mono'>: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</td>
                      </tr>
                      <tr>
                        <td className="font-semibold pr-4 text-white text-lg font-mono">File Type</td>
                        <td className='text-base font-mono'>: {selectedFile.filename.split(".")[1]} File</td>
                      </tr>
                      <tr>
                        <td className="font-semibold pr-4 text-white text-lg font-mono">Description</td>
                        <td className='text-base font-mono'>: {selectedFile.description}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold pr-4 text-white text-lg font-mono">Open</td>
                        <td className='text-base font-mono'>: <a href={`https://render-backend-1nl3.onrender.com/files/${selectedFile.filename}`} className="text-violet-500 border-b-2 border-violet-500"> Download</a></td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="mt-6 flex justify-end">
                    <button className="border-2 border-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition-all" onClick={() => setSelectedFile(null)}>Close</button>
                  </div>
                </div>
              </div>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Upload;
