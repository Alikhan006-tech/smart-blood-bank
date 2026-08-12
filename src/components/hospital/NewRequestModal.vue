<template>
  <TransitionRoot as="template" :show="open">
    <Dialog as="div" class="relative z-10" @close="close">
      <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
      </TransitionChild>

      <div class="fixed inset-0 z-10 overflow-y-auto">
        <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95" enter-to="opacity-100 translate-y-0 sm:scale-100" leave="ease-in duration-200" leave-from="opacity-100 translate-y-0 sm:scale-100" leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95">
            <DialogPanel class="relative transform overflow-hidden rounded-xl bg-white px-4 pb-4 pt-5 text-left shadow-soft transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
              <div>
                <div class="mt-3 text-center sm:mt-0 sm:text-left">
                  <DialogTitle as="h3" class="text-lg font-semibold leading-6 text-gray-900">New Blood Request</DialogTitle>
                  <div class="mt-4">
                    <form @submit.prevent="submitRequest">
                      <div class="space-y-4">
                        <div>
                          <label class="block text-sm font-medium text-gray-700">Blood Group</label>
                          <select v-model="form.bloodGroup" required class="input-field">
                            <option value="">Select</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                          </select>
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-gray-700">Units Needed</label>
                          <input type="number" v-model.number="form.units" min="1" required class="input-field" />
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-gray-700">Urgency</label>
                          <select v-model="form.urgency" required class="input-field">
                            <option value="normal">Normal</option>
                            <option value="urgent">Urgent</option>
                            <option value="emergency">Emergency</option>
                          </select>
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-gray-700">Patient Name (optional)</label>
                          <input type="text" v-model="form.patientName" class="input-field" />
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-gray-700">Notes</label>
                          <textarea v-model="form.notes" rows="2" class="input-field"></textarea>
                        </div>
                      </div>
                      <div class="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                        <button type="submit" class="btn-primary w-full sm:w-auto">Submit Request</button>
                        <button type="button" @click="close" class="btn-outline w-full sm:w-auto mt-3 sm:mt-0 sm:mr-3">Cancel</button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref } from 'vue';
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue';

const props = defineProps({ open: Boolean });
const emit = defineEmits(['close', 'submit']);

const form = ref({ bloodGroup: '', units: 1, urgency: 'normal', patientName: '', notes: '' });

const close = () => emit('close');

const submitRequest = () => {
  if (!form.value.bloodGroup || form.value.units < 1) {
    alert('Please fill all required fields.');
    return;
  }
  emit('submit', {
    blood_group: form.value.bloodGroup,
    units_needed: form.value.units,
    urgency: form.value.urgency,
    patient_name: form.value.patientName,
    notes: form.value.notes
  });
  form.value = { bloodGroup: '', units: 1, urgency: 'normal', patientName: '', notes: '' };
  close();
};
</script>