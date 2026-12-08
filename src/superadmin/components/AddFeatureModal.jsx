import { useState } from 'react';
import Modal, { ModalForm, ModalFooter, Field } from './Modal';
import axios from 'axios';
import { toast } from 'react-toastify';


const EMPTY = { name: '', description: ''};

// Keys are added in the same order as the fields on screen, so the first error is the top-most one.
function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Enter the feature name';
  return e;
}

// The form lives in its own component. Modal unmounts it when closed, so it always opens empty.
function FeatureForm({ onClose, onSubmit }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => (er[name] ? { ...er, [name]: undefined } : er));
  };

  const handleSubmit = async(e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const firstKey = Object.keys(found)[0];
    if (firstKey) {
      e.currentTarget.elements[firstKey]?.focus();
      return;
    }
    try{
      const feature = await axios.post(`http://localhost:5000/api/v1/superadmin/addfeatures`,{
      feature_name:values?.name?.trim(),
      description:values.description.trim()
    },{withCredentials:true})
     console.log(feature.data.message)
    toast.success("Feature Added Successfully")
    }catch(feature){
      toast.error("Something Went Wrong",feature.data.data)
    }
    
    onSubmit?.({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
    });
    onClose();
  };

  const bind = (name) => ({ name, value: values[name], onChange: handleChange, error: errors[name] });

  return (
    <ModalForm onSubmit={handleSubmit}>
      <Field label="Feature Name" required placeholder="Enter Feature Name" autoComplete="off" {...bind('name')} />
      <Field label="Description" required type="text" placeholder="Enter Features description" {...bind('description')} />
     
      <ModalFooter onCancel={onClose} submitLabel="Add Feature" />
    </ModalForm>
  );
}

// open / onClose: controlled by the page. onSubmit(school): called with the validated values.
export default function AddFeatureModal({ open, onClose, onSubmit }) {
  return (
    <Modal open={open} title="Add Feature" onClose={onClose} dismissOnOverlay={false}>
      <FeatureForm onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}