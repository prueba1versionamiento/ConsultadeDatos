import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-acciones-participaciones',
  templateUrl: '_accionesparticipaciones.html',
  standalone: true,
  imports: [SharedModule]
})
export class AccionesParticipacionesComponent extends BaseComponent implements OnInit, AfterViewInit {


  public lactividadeconomica: SelectItem[] = [{ label: '...', value: null }];

  public totalacciones: number;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuAccionesPartEmp', 'ACCIONES', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.tipoactividadccatalogo = 611;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.mdatos.mtipoactividadcdetalle = "";
  }

  actualizar() {
    super.actualizar();
    this.obtenerCalculoLiquido();
  }

  eliminar() {
    super.eliminar();
    this.obtenerCalculoLiquido();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'mtipoactividadcdetalle', 'i.pk.ccatalogo = t.tipoactividadccatalogo and i.pk.cdetalle = t.tipoactividadcdetalle');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.obtenerCalculoLiquido();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public actualizarRegistro(event: any, reg: any) {
    this.registro.mdatos.mtipoactividadcdetalle = this.lactividadeconomica.find(src => src.value == event.value).label;
  }


  public obtenerCalculoLiquido() {
    let suma = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];

        if (item !== undefined && !isNaN(item.vacciones)) {
          suma += parseFloat(item.vacciones);
        }
      }
    }

    this.totalacciones = suma;
  }



}
