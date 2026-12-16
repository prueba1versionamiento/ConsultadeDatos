import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CardModule } from 'primeng/card';


@Component({
  selector: 'app-atm',
  templateUrl: 'atmbatch.html',
  standalone: true,
  imports: [SharedModule, CardModule],
})
export class AtmBatchComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('tabla', { static: false }) tabla: ElementRef;
  @ViewChild('efectivo') inputEfectivo;
  @ViewChild('efectivolabel') labelEfectivo;
  consultaRubros = true;

  public total = 0;
  totalRegistros = 0;
  respuesta = true;
  montoproceso = 0;
  public listCajeros = [
  ]

  mostrardetalleatm = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.consultar();
  }

  ngAfterViewInit() {
  }

  actualizar() {
    super.actualizar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
    //super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {


    this.totalRegistros = 0;
    this.respuesta = false;


    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.monto = this.total;
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.listadetalleAtm != null) {
      this.listCajeros = resp.listadetalleAtm;
      this.mostrardetalleatm = true
    }
    this.totalRegistros = resp.totalRegistros;
    this.montoproceso = resp.montoTotal;
    this.respuesta = true;
  }



  public sumaTotal() {
    this.total = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
          this.total += parseFloat(item.monto);
        }
      }
    }
    this.total = parseFloat(this.total.toFixed(2));
  }


  /*****Limpiar Campos *****/
  handleClear() {
    this.rqMantenimiento.comentario = '';
    this.inputEfectivo.nativeElement.value = '';
    this.total = 0;
  }
  /**** Fin de Limpiar Campos*** */

}
