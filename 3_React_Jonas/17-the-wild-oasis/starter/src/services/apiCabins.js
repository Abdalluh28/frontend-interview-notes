import supabase, { supabaseUrl } from "./supabase";

export async function getCabins() {

    let { data, error } = await supabase
        .from('Cabin')
        .select('*')

    if (error) {
        console.error("Error fetching cabins:", error);
        return [];
    }

    return data;
}

export async function createEditCabin(cabinData, id = null) {

    const hasImagePath = cabinData.image?.startsWith?.(supabaseUrl);

    const imageName = `${Math.random()}-${cabinData.image.name}`.replace('/', '');

    const imagePath = hasImagePath ? cabinData.image : `${supabaseUrl}/storage/v1/object/public/cabin-images/${imageName}`;


    // 1. create/edit the cabin
    let query = supabase
        .from('Cabin')


    // A- create the cabin
    if (!id) {
        query = query.insert([{ ...cabinData, image: imagePath }]);
    }

    // B- edit the cabin
    if (id) {
        query = query
            .update({ ...cabinData, image: imagePath })
            .eq('id', id);
    }

    const { data, error } = await query.select().single();


    if (error) {
        console.error(error);
        throw new Error("Cabin could not be created");
    }


    // 2. Upload the cabin image
    if (hasImagePath) return data;

    const { error: storageError } = await supabase
        .storage
        .from('cabin-images')
        .upload(imageName, cabinData.image)


    // 3. delete the cabin if the image upload fails
    if (storageError) {
        console.error(storageError);
        await supabase
            .from('Cabin')
            .delete()
            .eq('id', data[0].id);
        throw new Error("Cabin image could not be uploaded");
    }

    return data[0];

}


export async function deleteCabin(id) {
    const { data, error } = await supabase
        .from('Cabin')
        .delete()
        .eq('id', id);

    if (error) {
        console.error(error);
        throw new Error("Cabin could not be deleted");
    }
    return data;
}