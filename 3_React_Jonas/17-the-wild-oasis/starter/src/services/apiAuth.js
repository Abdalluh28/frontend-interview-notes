import supabase, { supabaseUrl } from "./supabase";

export async function signupApi({ fullName, email, password }) {

    let { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                fullName,
                avatar: ""
            }
        }
    })

    if (error) {
        console.error(error);
        throw new Error(error.message);
    }

    return data;
}

export async function loginApi({ email, password }) {

    let { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    })


    if (error) {
        console.error(error);
        throw new Error(error.message);
    }
    console.log(data);
    return data;
}

export async function getUserApi() {

    const { data: session } = await supabase.auth.getSession()

    if (!session?.session) return null;

    const { data } = await supabase.auth.getUser()

    return data?.user;
}


export async function logoutApi() {

    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error(error);
        throw new Error(error.message);
    }
}


export async function updateCurrentUser({ fullName, avatar, password }) {
    // 1. update the password OR the fullName

    let updateData;
    if (password) updateData = { password };
    if (fullName) updateData = { data: { fullName } };

    const { data, error } = await supabase.auth.updateUser(updateData);

    if (error) {
        console.error(error);
        throw new Error(error.message);
    }
    if (!avatar) return data;


    // 2. upload the avatar
    const fileName = `avatar-${data.user.id}-${Math.random()}`;

    const { error: storageError } = await supabase.storage
        .from("avatars")
        .upload(fileName, avatar);

    if (storageError) throw new Error(storageError.message);

    // 3. Update avatar in the user
    const { data: updatedUser, error: userError } = await supabase.auth.updateUser({
        data: {
            avatar: `${supabaseUrl}/storage/v1/object/public/avatars/${fileName}`,
        },
    });

    if (userError) {
        console.error(userError);
        throw new Error(userError.message);
    }

    return updatedUser;


}