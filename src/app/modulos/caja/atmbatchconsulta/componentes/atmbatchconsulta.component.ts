import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';



@Component({
  selector: 'app-atmbatchconsulta',
  templateUrl: 'atmbatchconsulta.html',
  standalone: true,
  imports: [SharedModule]
})
export class AtmBatchConsultaComponent extends BaseComponent implements OnInit, AfterViewInit {



  listaAtm = [];
  listaDetalleAtm = [];
  fproceso: any;
  selected: any;

  atmtab = true;
  atmdetalle = false;
  currentTab: number;
  atmseleccionado: any = { pk: { cdispositivo: null } }

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();

  }

  ngAfterViewInit() {
  }

  actualizar() {
    super.actualizar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.listaAtm = [];
    this.listaDetalleAtm = [];
    this.atmseleccionado = {
      pk: { cdispositivo: null },
      fechainicio: null, fechafin: null
    }
    if (this.fproceso == null) {
      this.mostrarMensajeError("SELECCIONE LA FECHA DE PROCESO");
      return;
    }
    this.rqConsulta.fechaproceso = this.fechaToInteger(this.fproceso);
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'ATMBATCH';
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.cod == "OK")
      if (resp.listaatm != undefined)
        this.listaAtm = resp.listaatm;
    if (this.listaAtm.length == 0)
      this.mostrarMensajeWarn("NO EXISTE ATM PROCESADOS");
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {



    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  seleccionaRegistro(evento: any) {
    console.log(evento);


    this.atmtab = false;
    this.atmdetalle = true;
    if (evento.data != undefined && evento.data != null) {
      this.listaDetalleAtm = evento.data.detalle;
      this.atmseleccionado = evento.data;
    }
  }

  onTabChange(index: number) {
    console.log(index);

    if (index == 0) {
      this.atmtab = true;
      this.atmdetalle = false;
    }
    else {
      this.atmtab = false;
      this.atmdetalle = true;
    }
  }



}
