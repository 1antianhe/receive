const formatDate = (value: any, args: string, isNow: boolean) => {
    var dt = null
    if (isNow === true) dt = new Date()
    else dt = new Date(value)
    if (args == "yyyy.M.d") {
        let year = dt.getFullYear();
        let month = dt.getMonth() + 1;
        let date = dt.getDate();
        return `${year}.${month}.${date}`;
    } if (args == "yyyy-MM-dd HH:mm") {
        let year = dt.getFullYear();
        let month = (dt.getMonth() + 1).toString().padStart(2, "0");
        let date = dt.getDate().toString().padStart(2, "0");
        let hour = dt.getHours().toString().padStart(2, "0");
        let minute = dt.getMinutes().toString().padStart(2, "0");
        return `${year}-${month}-${date} ${hour}:${minute}`;
    } if (args == "M月d日 HH:mm") {
        let month = (dt.getMonth() + 1).toString();
        let date = dt.getDate().toString();
        let hour = dt.getHours().toString().padStart(2, "0");
        let minute = dt.getMinutes().toString().padStart(2, "0");
        return `${month}月${date}日 ${hour}:${minute}`;
    } if (args == "yyyy-MM-dd") {
        let year = dt.getFullYear();
        let month = (dt.getMonth() + 1).toString().padStart(2, "0");
        let date = dt.getDate().toString().padStart(2, "0");
        return `${year}-${month}-${date}`;
    }
}
export default formatDate