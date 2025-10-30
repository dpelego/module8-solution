(function () {
'use strict';

angular.module('NarrowItDownApp', [])
.controller('NarrowItDownController', NarrowItDownController)
.service('MenuSearchService', MenuSearchService)
.directive('foundItems', FoundItemsDirective);

NarrowItDownController.$inject = ['MenuSearchService'];
function NarrowItDownController(MenuSearchService) {
  var narrowCon = this;

  // If we set this to an empty array, the not found message will display right off the bat (or when someone deletes everything) which we don't want
  narrowCon.found = undefined;
  narrowCon.searchTerm = "";

  narrowCon.narrowDown = function(){
    // Requirements say we need to handle an empty textbox (since if we don't, it would technically match everything)
    // It didn't mention what to do with whitespace but we're going to trim that and treat it as empty
    // Either white space, an empty string, or undefined/null value will return false here
    if (!narrowCon.searchTerm?.trim()){
        narrowCon.found = [];
        return;
    }

    MenuSearchService.getMatchedMenuItems(narrowCon.searchTerm)
        .then(function(result){
            narrowCon.found = result;
        });
  }

  narrowCon.removeItem = function(index) {
    narrowCon.found.splice(index,1)

    // Check if the array is empty. If so, we set it to undefined so that the nothing found message doesn't appear
    narrowCon.found = narrowCon.found.length == 0 ? undefined : narrowCon.found;
  }
}


MenuSearchService.$inject = ['$http'];
function MenuSearchService($http) {
  var service = this;
    
  service.getMatchedMenuItems = function (searchTerm) {
      // TODO: Implement the HTTP call and filtering
      return $http({
          method: "GET",
          url: "https://coursera-jhu-default-rtdb.firebaseio.com/menu_items.json"
      }).then(function (response) {
        console.log(response);
        var data = response.data;

        /*
        The json looks something like this: 

        data
            A
                    0.description
                    1.description
                    ...
            B
            C
            ...
        
        There are probably more elegant ways of looping through it (reduce/filter/map/etc) but for simplicity we'll stick to a nested for loop
        First one loops through each letter (A -> B -> C etc) and the second one loops through each number inside that letter (0 -> 1)
        The second loop gets the description of the item and searches for it
        We are assuming the description is always populated. If it's undefined, the toLowerCase() call might cause an issue
        */
        var foundItems = [];
        var lowerSearchTerm = searchTerm.toLowerCase();
        for (var key in data){
            var menuItems = data[key].menu_items;
            for (var itemIndex in menuItems){
                var item = menuItems[itemIndex];
                if (item.description.toLowerCase().indexOf(lowerSearchTerm) !== -1){
                    foundItems.push(item);
                }
            }
        }
        return foundItems;
      });
  };
}

function FoundItemsDirective() {
    var ddo = {
        restrict: 'E',
        templateUrl: 'foundItems.html',
        scope: {
            items: '<',
            onRemove: '&'
        },
        
        controller: FoundItemsDirectiveController,
        controllerAs: 'foundCon',
        bindToController: true
    };
    
    return ddo;
}

function FoundItemsDirectiveController() {
    var foundCon = this;

    foundCon.nothingFound = function () {
        return foundCon.items && foundCon.items.length === 0;
    };
}


})();
