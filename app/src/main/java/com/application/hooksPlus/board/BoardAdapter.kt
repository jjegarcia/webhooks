package com.application.hooksPlus.board


import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.application.hooksPlus.databinding.BoardTileBinding
import com.application.hooksPlus.support.AdditionalHandlersBridge
import com.application.hooksPlus.support.CurrentLists

class BoardAdapter(
    val boardBinder: BoardBinder,
    var masterArray: List<CurrentLists>,
    private var rootSize: Int,
    val additionalHandlersBridge: AdditionalHandlersBridge

) : RecyclerView.Adapter<BoardAdapter.ViewHolder>() {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val binding = BoardTileBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        boardBinder.setBoardBinder(
            holder = holder,
            position = position
        )
    }

    override fun getItemCount() = masterArray[rootSize - 1].boardList.size//items.size

    class ViewHolder(binding: BoardTileBinding) : RecyclerView.ViewHolder(binding.root) {
        val item = binding.rowTileBox.word
        val bottomPadding = binding.bottomPadding
        val tileBox = binding.rowTileBox.root
    }
}
