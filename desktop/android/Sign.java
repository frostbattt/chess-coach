import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import java.io.*;
import java.util.*;
import java.security.*;
import java.security.cert.X509Certificate;

class Sign {
    public static void main(String[] args) throws Exception {
        File output = new File(args[2]);
        char[] pass = System.getenv("COACH_SIGN_PASS").toCharArray();
        KeyStore keys = KeyStore.getInstance(new File(args[0]),pass);
        X509Certificate cert=(X509Certificate)keys.getCertificate("coach");
        PrivateKey key=(PrivateKey)keys.getKey("coach",pass);
        ApkSigner.SignerConfig signer=new ApkSigner.SignerConfig.Builder("coach",key,List.of(cert)).build();
        new ApkSigner.Builder(List.of(signer)).setInputApk(new File(args[1])).setOutputApk(output)
            .setV1SigningEnabled(false).setV2SigningEnabled(true).setV3SigningEnabled(true)
            .setV4SigningEnabled(false).build().sign();
        ApkVerifier.Result r=new ApkVerifier.Builder(output).setMinCheckedPlatformVersion(26).build().verify();
        if(!r.isVerified()||!r.isVerifiedUsingV2Scheme()||!r.isVerifiedUsingV3Scheme()||!r.getSignerCertificates().contains(cert))
            throw new IOException("Signature check failed: "+r.getErrors());
        System.out.println("PASS APK v2 + v3. Signing certificate SHA-256 "+HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(cert.getEncoded())));
    }
}
