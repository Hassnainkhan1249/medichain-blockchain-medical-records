// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title MedicalRecordsSystem
 * @author Blockchain Healthcare Team
 * @notice Blockchain-Based Secure Medical Records Management System
 * @dev Implements role-based access control, cryptographic hashing,
 *      and immutable record storage on the Ethereum blockchain.
 *
 * Architecture:
 * - Patients own their medical records
 * - Doctors can be granted access by patients
 * - Admins/Hospitals manage the system
 * - All records are stored as cryptographic hashes
 * - Access permissions are fully patient-controlled
 */

contract MedicalRecordsSystem {

    // =============================================
    //  ENUMS
    // =============================================

    /// @dev Defines the roles available in the system
    enum Role { None, Patient, Doctor, Admin }

    /// @dev Tracks the status of a medical record
    enum RecordStatus { Active, Archived, Deleted }

    // =============================================
    //  STRUCTS
    // =============================================

    /// @dev Stores patient profile information
    struct Patient {
        address walletAddress;   // Ethereum wallet address
        string name;             // Patient full name (encrypted off-chain)
        string dateOfBirth;      // Date of birth
        string bloodGroup;       // Blood group (A+, B-, etc.)
        string contactInfo;      // Contact information hash
        uint256 registeredAt;    // Registration timestamp
        bool isActive;           // Account active status
        uint256[] recordIds;     // List of medical record IDs
    }

    /// @dev Stores doctor profile information
    struct Doctor {
        address walletAddress;   // Ethereum wallet address
        string name;             // Doctor full name
        string specialization;   // Medical specialization
        string licenseNumber;    // Medical license number
        string hospitalAffiliation; // Hospital or clinic name
        uint256 registeredAt;    // Registration timestamp
        bool isVerified;         // Verification by admin
        bool isActive;           // Account active status
    }

    /// @dev Stores admin/hospital profile information
    struct Admin {
        address walletAddress;   // Ethereum wallet address
        string name;             // Admin or hospital name
        string hospitalId;       // Unique hospital identifier
        uint256 registeredAt;    // Registration timestamp
        bool isActive;           // Account active status
    }

    /// @dev Represents a single medical record entry
    struct MedicalRecord {
        uint256 id;                  // Unique record ID
        address patientAddress;      // Owner patient address
        address doctorAddress;       // Creating doctor address
        string recordType;           // Type: Diagnosis, Lab, Prescription, etc.
        string title;                // Record title/summary
        string dataHash;             // SHA-256 hash of the actual medical data
        string ipfsHash;             // IPFS CID for encrypted data storage
        uint256 createdAt;           // Creation timestamp
        uint256 updatedAt;           // Last update timestamp
        RecordStatus status;         // Active, Archived, or Deleted
        string[] updateHashes;       // History of previous data hashes
    }

    /// @dev Tracks access permission details
    struct AccessPermission {
        address grantedTo;       // Doctor/entity granted access
        address grantedBy;       // Patient who granted access
        uint256 grantedAt;       // When access was granted
        uint256 expiresAt;       // 0 = permanent, else expiry timestamp
        bool isActive;           // Current permission status
        string permissionLevel;  // "read", "write", "full"
    }

    // =============================================
    //  STATE VARIABLES
    // =============================================

    address public contractOwner;           // Deployer address
    uint256 public totalRecords;            // Counter for record IDs
    uint256 public totalPatients;           // Total registered patients
    uint256 public totalDoctors;            // Total registered doctors
    uint256 public totalAdmins;             // Total registered admins

    // Role mappings
    mapping(address => Role) public userRoles;

    // Profile mappings
    mapping(address => Patient) public patients;
    mapping(address => Doctor) public doctors;
    mapping(address => Admin) public admins;

    // Record storage
    mapping(uint256 => MedicalRecord) public medicalRecords;

    // Access control: patient => doctor => permission details
    mapping(address => mapping(address => AccessPermission)) public accessPermissions;

    // Track which doctors have access to a patient's records
    mapping(address => address[]) public patientDoctorList;

    // Track which patients a doctor can access
    mapping(address => address[]) public doctorPatientList;

    // Record hash verification registry
    mapping(string => bool) public recordHashExists;
    mapping(string => uint256) public hashToRecordId;

    // =============================================
    //  EVENTS
    // =============================================

    event PatientRegistered(address indexed patient, string name, uint256 timestamp);
    event DoctorRegistered(address indexed doctor, string name, string specialization, uint256 timestamp);
    event AdminRegistered(address indexed admin, string name, uint256 timestamp);
    event DoctorVerified(address indexed doctor, address indexed verifiedBy, uint256 timestamp);

    event RecordCreated(
        uint256 indexed recordId,
        address indexed patient,
        address indexed doctor,
        string recordType,
        string dataHash,
        uint256 timestamp
    );

    event RecordUpdated(
        uint256 indexed recordId,
        address indexed updatedBy,
        string oldHash,
        string newHash,
        uint256 timestamp
    );

    event RecordArchived(uint256 indexed recordId, address indexed archivedBy, uint256 timestamp);
    event RecordDeleted(uint256 indexed recordId, address indexed deletedBy, uint256 timestamp);

    event AccessGranted(
        address indexed patient,
        address indexed doctor,
        string permissionLevel,
        uint256 expiresAt,
        uint256 timestamp
    );

    event AccessRevoked(
        address indexed patient,
        address indexed doctor,
        uint256 timestamp
    );

    event RecordVerified(uint256 indexed recordId, string dataHash, bool isValid, uint256 timestamp);

    // =============================================
    //  MODIFIERS
    // =============================================

    /// @dev Restricts function to contract owner only
    modifier onlyOwner() {
        require(msg.sender == contractOwner, "MRS: Not contract owner");
        _;
    }

    /// @dev Restricts function to registered admins only
    modifier onlyAdmin() {
        require(
            userRoles[msg.sender] == Role.Admin,
            "MRS: Admin access required"
        );
        require(admins[msg.sender].isActive, "MRS: Admin account inactive");
        _;
    }

    /// @dev Restricts function to registered and verified doctors
    modifier onlyVerifiedDoctor() {
        require(
            userRoles[msg.sender] == Role.Doctor,
            "MRS: Doctor access required"
        );
        require(doctors[msg.sender].isVerified, "MRS: Doctor not verified");
        require(doctors[msg.sender].isActive, "MRS: Doctor account inactive");
        _;
    }

    /// @dev Restricts function to registered patients
    modifier onlyPatient() {
        require(
            userRoles[msg.sender] == Role.Patient,
            "MRS: Patient access required"
        );
        require(patients[msg.sender].isActive, "MRS: Patient account inactive");
        _;
    }

    /// @dev Checks if the caller has access to a specific patient's records
    modifier hasAccess(address _patientAddress) {
        require(
            msg.sender == _patientAddress ||
            _hasValidAccess(_patientAddress, msg.sender) ||
            userRoles[msg.sender] == Role.Admin,
            "MRS: Access denied to patient records"
        );
        _;
    }

    /// @dev Ensures the address is not already registered
    modifier notRegistered() {
        require(
            userRoles[msg.sender] == Role.None,
            "MRS: Address already registered"
        );
        _;
    }

    /// @dev Validates that a string is not empty
    modifier notEmpty(string memory _str) {
        require(bytes(_str).length > 0, "MRS: String cannot be empty");
        _;
    }

    // =============================================
    //  CONSTRUCTOR
    // =============================================

    /**
     * @notice Initializes the contract and sets deployer as first admin
     * @dev The deployer automatically gets Admin role
     */
    constructor() {
        contractOwner = msg.sender;
        userRoles[msg.sender] = Role.Admin;
        admins[msg.sender] = Admin({
            walletAddress: msg.sender,
            name: "System Administrator",
            hospitalId: "SYSTEM-001",
            registeredAt: block.timestamp,
            isActive: true
        });
        totalAdmins = 1;

        emit AdminRegistered(msg.sender, "System Administrator", block.timestamp);
    }

    // =============================================
    //  REGISTRATION FUNCTIONS
    // =============================================

    /**
     * @notice Register a new patient in the system
     * @param _name Patient's full name (store encrypted version)
     * @param _dateOfBirth Patient's date of birth
     * @param _bloodGroup Patient's blood group (A+, B-, O+, etc.)
     * @param _contactInfo Hashed contact information
     * @dev Only unregistered addresses can register as patients
     */
    function registerPatient(
        string memory _name,
        string memory _dateOfBirth,
        string memory _bloodGroup,
        string memory _contactInfo
    ) external notRegistered notEmpty(_name) {
        userRoles[msg.sender] = Role.Patient;

        uint256[] memory emptyRecords;
        patients[msg.sender] = Patient({
            walletAddress: msg.sender,
            name: _name,
            dateOfBirth: _dateOfBirth,
            bloodGroup: _bloodGroup,
            contactInfo: _contactInfo,
            registeredAt: block.timestamp,
            isActive: true,
            recordIds: emptyRecords
        });

        totalPatients++;
        emit PatientRegistered(msg.sender, _name, block.timestamp);
    }

    /**
     * @notice Register a new doctor in the system
     * @param _name Doctor's full name
     * @param _specialization Medical specialization (e.g., Cardiology)
     * @param _licenseNumber Medical license number
     * @param _hospitalAffiliation Hospital or clinic name
     * @dev Doctors require admin verification before they can create records
     */
    function registerDoctor(
        string memory _name,
        string memory _specialization,
        string memory _licenseNumber,
        string memory _hospitalAffiliation
    ) external notRegistered notEmpty(_name) notEmpty(_licenseNumber) {
        userRoles[msg.sender] = Role.Doctor;

        doctors[msg.sender] = Doctor({
            walletAddress: msg.sender,
            name: _name,
            specialization: _specialization,
            licenseNumber: _licenseNumber,
            hospitalAffiliation: _hospitalAffiliation,
            registeredAt: block.timestamp,
            isVerified: false,    // Requires admin approval
            isActive: true
        });

        totalDoctors++;
        emit DoctorRegistered(msg.sender, _name, _specialization, block.timestamp);
    }

    /**
     * @notice Register a new admin/hospital in the system
     * @param _name Admin or hospital name
     * @param _hospitalId Unique hospital identifier
     * @dev Only the contract owner can register new admins
     */
    function registerAdmin(
        string memory _name,
        string memory _hospitalId
    ) external onlyOwner notEmpty(_name) {
        require(userRoles[msg.sender] != Role.None || msg.sender == contractOwner, "MRS: Invalid");

        address newAdmin = msg.sender; // In production, pass target address
        admins[newAdmin] = Admin({
            walletAddress: newAdmin,
            name: _name,
            hospitalId: _hospitalId,
            registeredAt: block.timestamp,
            isActive: true
        });

        totalAdmins++;
        emit AdminRegistered(newAdmin, _name, block.timestamp);
    }

    // =============================================
    //  ADMIN FUNCTIONS
    // =============================================

    /**
     * @notice Verify a registered doctor's credentials
     * @param _doctorAddress Address of the doctor to verify
     * @dev Only admins can verify doctors; emits DoctorVerified event
     */
    function verifyDoctor(address _doctorAddress) external onlyAdmin {
        require(
            userRoles[_doctorAddress] == Role.Doctor,
            "MRS: Address is not a registered doctor"
        );
        require(
            !doctors[_doctorAddress].isVerified,
            "MRS: Doctor already verified"
        );

        doctors[_doctorAddress].isVerified = true;
        emit DoctorVerified(_doctorAddress, msg.sender, block.timestamp);
    }

    /**
     * @notice Deactivate a patient account
     * @param _patientAddress Address of the patient to deactivate
     */
    function deactivatePatient(address _patientAddress) external onlyAdmin {
        require(userRoles[_patientAddress] == Role.Patient, "MRS: Not a patient");
        patients[_patientAddress].isActive = false;
    }

    /**
     * @notice Deactivate a doctor account
     * @param _doctorAddress Address of the doctor to deactivate
     */
    function deactivateDoctor(address _doctorAddress) external onlyAdmin {
        require(userRoles[_doctorAddress] == Role.Doctor, "MRS: Not a doctor");
        doctors[_doctorAddress].isActive = false;
    }

    // =============================================
    //  RECORD MANAGEMENT FUNCTIONS
    // =============================================

    /**
     * @notice Create a new medical record for a patient
     * @param _patientAddress Address of the patient
     * @param _recordType Type of record (Diagnosis, Prescription, Lab Result, etc.)
     * @param _title Short descriptive title of the record
     * @param _dataHash SHA-256 hash of the encrypted medical data
     * @param _ipfsHash IPFS content identifier for encrypted data storage
     * @dev Only verified doctors with patient permission can create records
     */
    function createMedicalRecord(
        address _patientAddress,
        string memory _recordType,
        string memory _title,
        string memory _dataHash,
        string memory _ipfsHash
    ) external onlyVerifiedDoctor hasAccess(_patientAddress) notEmpty(_dataHash) {
        require(
            userRoles[_patientAddress] == Role.Patient,
            "MRS: Target is not a registered patient"
        );
        require(
            !recordHashExists[_dataHash],
            "MRS: Duplicate record hash detected"
        );

        totalRecords++;
        uint256 newRecordId = totalRecords;

        string[] memory emptyHistory;
        medicalRecords[newRecordId] = MedicalRecord({
            id: newRecordId,
            patientAddress: _patientAddress,
            doctorAddress: msg.sender,
            recordType: _recordType,
            title: _title,
            dataHash: _dataHash,
            ipfsHash: _ipfsHash,
            createdAt: block.timestamp,
            updatedAt: block.timestamp,
            status: RecordStatus.Active,
            updateHashes: emptyHistory
        });

        // Register hash to prevent duplicates
        recordHashExists[_dataHash] = true;
        hashToRecordId[_dataHash] = newRecordId;

        // Link record to patient
        patients[_patientAddress].recordIds.push(newRecordId);

        emit RecordCreated(
            newRecordId,
            _patientAddress,
            msg.sender,
            _recordType,
            _dataHash,
            block.timestamp
        );
    }

    /**
     * @notice Update an existing medical record
     * @param _recordId ID of the record to update
     * @param _newDataHash New SHA-256 hash of updated medical data
     * @param _newIpfsHash Updated IPFS CID for the new data
     * @dev Preserves the history of previous hashes for audit trail
     */
    function updateMedicalRecord(
        uint256 _recordId,
        string memory _newDataHash,
        string memory _newIpfsHash
    ) external notEmpty(_newDataHash) {
        MedicalRecord storage record = medicalRecords[_recordId];

        require(record.id != 0, "MRS: Record does not exist");
        require(record.status == RecordStatus.Active, "MRS: Record is not active");
        require(!recordHashExists[_newDataHash], "MRS: Duplicate hash");

        // Only creating doctor or admin can update
        require(
            msg.sender == record.doctorAddress ||
            userRoles[msg.sender] == Role.Admin,
            "MRS: Only creator or admin can update"
        );

        string memory oldHash = record.dataHash;

        // Store old hash in history for immutable audit trail
        record.updateHashes.push(oldHash);

        // Update with new data
        recordHashExists[_newDataHash] = true;
        hashToRecordId[_newDataHash] = _recordId;

        record.dataHash = _newDataHash;
        record.ipfsHash = _newIpfsHash;
        record.updatedAt = block.timestamp;

        emit RecordUpdated(_recordId, msg.sender, oldHash, _newDataHash, block.timestamp);
    }

    /**
     * @notice Archive a medical record (soft delete, preserves data)
     * @param _recordId ID of the record to archive
     */
    function archiveRecord(uint256 _recordId) external {
        MedicalRecord storage record = medicalRecords[_recordId];
        require(record.id != 0, "MRS: Record does not exist");
        require(
            msg.sender == record.patientAddress ||
            msg.sender == record.doctorAddress ||
            userRoles[msg.sender] == Role.Admin,
            "MRS: Not authorized to archive"
        );

        record.status = RecordStatus.Archived;
        emit RecordArchived(_recordId, msg.sender, block.timestamp);
    }

    // =============================================
    //  ACCESS CONTROL FUNCTIONS
    // =============================================

    /**
     * @notice Grant a doctor access to your medical records
     * @param _doctorAddress Address of the doctor to grant access
     * @param _permissionLevel Access level: "read", "write", or "full"
     * @param _expiresAt Unix timestamp for expiry (0 = permanent access)
     * @dev Only patients can grant access; emits AccessGranted event
     */
    function grantAccess(
        address _doctorAddress,
        string memory _permissionLevel,
        uint256 _expiresAt
    ) external onlyPatient {
        require(
            userRoles[_doctorAddress] == Role.Doctor,
            "MRS: Target is not a registered doctor"
        );
        require(
            doctors[_doctorAddress].isVerified,
            "MRS: Doctor is not verified"
        );
        require(
            _expiresAt == 0 || _expiresAt > block.timestamp,
            "MRS: Invalid expiry timestamp"
        );

        bool wasAlreadyGranted = accessPermissions[msg.sender][_doctorAddress].isActive;

        accessPermissions[msg.sender][_doctorAddress] = AccessPermission({
            grantedTo: _doctorAddress,
            grantedBy: msg.sender,
            grantedAt: block.timestamp,
            expiresAt: _expiresAt,
            isActive: true,
            permissionLevel: _permissionLevel
        });

        // Add to lists only if new relationship
        if (!wasAlreadyGranted) {
            patientDoctorList[msg.sender].push(_doctorAddress);
            doctorPatientList[_doctorAddress].push(msg.sender);
        }

        emit AccessGranted(
            msg.sender,
            _doctorAddress,
            _permissionLevel,
            _expiresAt,
            block.timestamp
        );
    }

    /**
     * @notice Revoke a doctor's access to your medical records
     * @param _doctorAddress Address of the doctor to revoke access from
     * @dev Only the patient can revoke their own granted access
     */
    function revokeAccess(address _doctorAddress) external onlyPatient {
        require(
            accessPermissions[msg.sender][_doctorAddress].isActive,
            "MRS: No active access to revoke"
        );

        accessPermissions[msg.sender][_doctorAddress].isActive = false;

        emit AccessRevoked(msg.sender, _doctorAddress, block.timestamp);
    }

    // =============================================
    //  VIEW / READ FUNCTIONS
    // =============================================

    /**
     * @notice Get a patient's complete profile
     * @param _patientAddress Address of the patient
     * @return Patient struct with all profile data
     */
    function getPatient(address _patientAddress)
        external
        view
        returns (Patient memory)
    {
        require(
            userRoles[_patientAddress] == Role.Patient,
            "MRS: Address is not a patient"
        );
        return patients[_patientAddress];
    }

    /**
     * @notice Get a doctor's complete profile
     * @param _doctorAddress Address of the doctor
     * @return Doctor struct with all profile data
     */
    function getDoctor(address _doctorAddress)
        external
        view
        returns (Doctor memory)
    {
        require(
            userRoles[_doctorAddress] == Role.Doctor,
            "MRS: Address is not a doctor"
        );
        return doctors[_doctorAddress];
    }

    /**
     * @notice Retrieve a specific medical record by ID
     * @param _recordId ID of the medical record
     * @return MedicalRecord struct with all record data
     */
    function getMedicalRecord(uint256 _recordId)
        external
        view
        returns (MedicalRecord memory)
    {
        MedicalRecord memory record = medicalRecords[_recordId];
        require(record.id != 0, "MRS: Record does not exist");

        // Check access: patient, authorized doctor, or admin
        require(
            msg.sender == record.patientAddress ||
            _hasValidAccess(record.patientAddress, msg.sender) ||
            userRoles[msg.sender] == Role.Admin ||
            msg.sender == record.doctorAddress,
            "MRS: Access denied to this record"
        );

        return record;
    }

    /**
     * @notice Get all record IDs belonging to a patient
     * @param _patientAddress Address of the patient
     * @return Array of record IDs
     */
    function getPatientRecordIds(address _patientAddress)
        external
        view
        hasAccess(_patientAddress)
        returns (uint256[] memory)
    {
        return patients[_patientAddress].recordIds;
    }

    /**
     * @notice Get all doctors who have access to a patient's records
     * @param _patientAddress Address of the patient
     * @return Array of doctor addresses
     */
    function getPatientDoctors(address _patientAddress)
        external
        view
        returns (address[] memory)
    {
        require(
            msg.sender == _patientAddress || userRoles[msg.sender] == Role.Admin,
            "MRS: Only patient or admin can view this"
        );
        return patientDoctorList[_patientAddress];
    }

    /**
     * @notice Get all patients a doctor has access to
     * @param _doctorAddress Address of the doctor
     * @return Array of patient addresses
     */
    function getDoctorPatients(address _doctorAddress)
        external
        view
        returns (address[] memory)
    {
        require(
            msg.sender == _doctorAddress || userRoles[msg.sender] == Role.Admin,
            "MRS: Only doctor or admin can view this"
        );
        return doctorPatientList[_doctorAddress];
    }

    /**
     * @notice Check access permission details between patient and doctor
     * @param _patientAddress Address of the patient
     * @param _doctorAddress Address of the doctor
     * @return AccessPermission struct with permission details
     */
    function getAccessPermission(address _patientAddress, address _doctorAddress)
        external
        view
        returns (AccessPermission memory)
    {
        return accessPermissions[_patientAddress][_doctorAddress];
    }

    /**
     * @notice Get the role of any address in the system
     * @param _address The address to check
     * @return Role enum value (0=None, 1=Patient, 2=Doctor, 3=Admin)
     */
    function getUserRole(address _address) external view returns (Role) {
        return userRoles[_address];
    }

    // =============================================
    //  VERIFICATION FUNCTIONS
    // =============================================

    /**
     * @notice Verify the integrity of a medical record using its hash
     * @param _recordId ID of the record to verify
     * @param _dataHash Hash to verify against the stored hash
     * @return isValid True if the hash matches the stored hash
     * @dev This proves data hasn't been tampered with
     */
    function verifyRecord(uint256 _recordId, string memory _dataHash)
        external
        returns (bool isValid)
    {
        MedicalRecord memory record = medicalRecords[_recordId];
        require(record.id != 0, "MRS: Record does not exist");

        isValid = keccak256(abi.encodePacked(record.dataHash)) ==
                  keccak256(abi.encodePacked(_dataHash));

        emit RecordVerified(_recordId, _dataHash, isValid, block.timestamp);
        return isValid;
    }

    /**
     * @notice Check if a hash exists in the blockchain registry
     * @param _hash The hash to check
     * @return exists True if the hash is registered
     */
    function isHashRegistered(string memory _hash) external view returns (bool exists) {
        return recordHashExists[_hash];
    }

    /**
     * @notice Get the update history hashes for a record
     * @param _recordId ID of the record
     * @return Array of previous data hashes (audit trail)
     */
    function getRecordHistory(uint256 _recordId)
        external
        view
        returns (string[] memory)
    {
        MedicalRecord memory record = medicalRecords[_recordId];
        require(record.id != 0, "MRS: Record does not exist");
        require(
            msg.sender == record.patientAddress ||
            _hasValidAccess(record.patientAddress, msg.sender) ||
            userRoles[msg.sender] == Role.Admin,
            "MRS: Access denied"
        );
        return record.updateHashes;
    }

    /**
     * @notice Get system-wide statistics
     * @return _totalPatients Total registered patients
     * @return _totalDoctors Total registered doctors
     * @return _totalRecords Total medical records created
     * @return _totalAdmins Total registered admins
     */
    function getSystemStats()
        external
        view
        returns (
            uint256 _totalPatients,
            uint256 _totalDoctors,
            uint256 _totalRecords,
            uint256 _totalAdmins
        )
    {
        return (totalPatients, totalDoctors, totalRecords, totalAdmins);
    }

    // =============================================
    //  INTERNAL HELPER FUNCTIONS
    // =============================================

    /**
     * @dev Checks if a doctor has valid (non-expired) access to a patient's records
     * @param _patientAddress Patient's address
     * @param _doctorAddress Doctor's address
     * @return True if access is valid and not expired
     */
    function _hasValidAccess(address _patientAddress, address _doctorAddress)
        internal
        view
        returns (bool)
    {
        AccessPermission memory perm = accessPermissions[_patientAddress][_doctorAddress];
        if (!perm.isActive) return false;
        if (perm.expiresAt != 0 && block.timestamp > perm.expiresAt) return false;
        return true;
    }
}
