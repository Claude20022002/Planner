"""Rattache le calcul et ses enfants à un objet Job sous Windows."""

from ctypes import WinDLL, WinError, byref, sizeof, c_size_t, c_ulonglong, Structure
from ctypes import wintypes

kernel = WinDLL("kernel32", use_last_error=True)
kernel.CreateJobObjectW.argtypes = (wintypes.LPVOID, wintypes.LPCWSTR)
kernel.CreateJobObjectW.restype = wintypes.HANDLE
kernel.SetInformationJobObject.argtypes = (wintypes.HANDLE, wintypes.INT, wintypes.LPVOID, wintypes.DWORD)
kernel.AssignProcessToJobObject.argtypes = (wintypes.HANDLE, wintypes.HANDLE)
kernel.OpenProcess.argtypes = (wintypes.DWORD, wintypes.BOOL, wintypes.DWORD)
kernel.OpenProcess.restype = wintypes.HANDLE
kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
kernel.TerminateJobObject.argtypes = (wintypes.HANDLE, wintypes.UINT)


class BasicLimits(Structure):
    _fields_ = (
        ("process_cpu", c_ulonglong), ("job_cpu", c_ulonglong), ("flags", wintypes.DWORD),
        ("min_working_set", c_size_t), ("max_working_set", c_size_t),
        ("active_limit", wintypes.DWORD), ("affinity", c_size_t),
        ("priority", wintypes.DWORD), ("scheduling", wintypes.DWORD),
    )


class ExtendedLimits(Structure):
    _fields_ = (("basic", BasicLimits), ("io", c_ulonglong * 6), ("memory", c_size_t * 4))


class Job:
    """Ferme l'arbre de calcul quand son délai expire ou que le parent se termine."""

    def __init__(self, pid):
        self.handle = kernel.CreateJobObjectW(None, None)
        if not self.handle:
            raise WinError()
        process = kernel.OpenProcess(0x0100 | 0x0001, False, pid)
        try:
            limits = ExtendedLimits()
            limits.basic.flags = 0x00002000
            if not process or not kernel.SetInformationJobObject(self.handle, 9, byref(limits), sizeof(limits)):
                raise WinError()
            if not kernel.AssignProcessToJobObject(self.handle, process):
                raise WinError()
        except OSError:
            self.close()
            raise
        finally:
            if process:
                kernel.CloseHandle(process)

    def terminate(self):
        """Tue tous les processus membres du Job."""
        return bool(kernel.TerminateJobObject(self.handle, 124))

    def close(self):
        """Libère le Job et les éventuels processus qui en dépendent."""
        kernel.CloseHandle(self.handle)
