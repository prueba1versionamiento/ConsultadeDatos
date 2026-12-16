import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-entrada-salida',
  templateUrl: '_entradaSalida.html',
  standalone: true,
  imports: [SharedModule]
})
export class EntradaSalidaComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lcausas: SelectItem[] = [{ label: '...', value: null }];

  private actualiza: boolean = true;

  public contadorSalidaNull: number = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuEmpleadoEntradaSalida', 'EMPLEADOENTRADASALIDA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    this.mcampos.camposfecha.fentrada = null;
    this.mcampos.camposfecha.fsalida = null;
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.ccausasalidaccatalogo = 9394;
  }

  actualizar() {
    this.registro.pk.fentrada = this.fechaToInteger(this.mcampos.camposfecha.fentrada);
    this.registro.fsalida = this.fechaToInteger(this.mcampos.camposfecha.fsalida);
    this.validarFechas();
    if (this.actualiza == true) {
      super.actualizar();
      this.validaRegistros(this.lregistros);
    }
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    this.mcampos.camposfecha.fentrada = this.integerToDate(registro.pk.fentrada);
    this.mcampos.camposfecha.fsalida = this.integerToDate(registro.fsalida);
    this.registro.ccausasalidacdetalle = registro.ccausasalidacdetalle;
    super.selectRegistro(registro);
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.fentrada', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncausa', 'i.pk.ccatalogo=t.ccausasalidaccatalogo and i.pk.cdetalle=t.ccausasalidacdetalle');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod != 'OK') {
      return;
    }
    this.validaRegistros(resp.EMPLEADOENTRADASALIDA);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    if (resp.cod == 'OK') {
      super.mostrarMensajeSuccess('TRANSACCION FINALIZADA CORRECTAMENTE');
      this.consultar();
    }
  }

  validarFechas() {
    const [reg] = this.lregistrosOriginales.filter(o => {
      return this.registro.pk.fentrada <= o.fsalida && this.registro.pk.fentrada >= o.pk.fentrada && o.pk.fentrada != this.registro.pk.fentrada;
    });

    if (!this.estaVacio(reg)) {
      this.mostrarDialogoGenerico = true;
      this.mostrarMensajeError("LA FECHA DE ENTRADA NO PUEDE ESTAR ENTRE LAS FECHAS DE OTRO REGISTRO");
      this.actualiza = false;
      setTimeout(() => {
        this.limpiarMensajes();
      }, 5000);
      return;
    }

    if (this.estaVacio(this.mcampos.camposfecha.fsalida)) {
      this.actualiza = true;
      return;
    }

    const [regsalida] = this.lregistrosOriginales.filter(o => {
      return this.registro.fsalida <= o.fsalida && o.pk.fentrada != this.registro.pk.fentrada;
    });

    if (!this.estaVacio(regsalida)) {
      this.mostrarDialogoGenerico = true;
      this.mostrarMensajeError("LA FECHA DE SALIDA NO PUEDE ESTAR ENTRE LAS FECHAS DE OTRO REGISTRO");
      this.actualiza = false;
      setTimeout(() => {
        this.limpiarMensajes();
      }, 5000);
      return;
    }

    if (this.registro.pk.fentrada > this.registro.fsalida) {
      this.mostrarDialogoGenerico = true;
      this.mostrarMensajeError("LA FECHA DE SALIDA NO PUEDE SER MAYOR A LA FECHA DE ENTRADA");
      this.actualiza = false;
      setTimeout(() => {
        this.limpiarMensajes();
      }, 5000);
      return;
    }

    this.actualiza = true;
  }

  validaRegistros(lentradassalidas) {
    this.contadorSalidaNull = 0;
    for (const iterator of lentradassalidas) {
      if (this.estaVacio(iterator.fsalida)) {
        this.contadorSalidaNull = this.contadorSalidaNull + 1;
      }
    }
  }

}
