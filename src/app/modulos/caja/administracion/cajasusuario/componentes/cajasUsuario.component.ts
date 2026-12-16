import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PickListModule } from 'primeng/picklist';
import { DragDropModule } from 'primeng/dragdrop';
import { OrderListModule } from 'primeng/orderlist';


@Component({
  selector: 'app-caja-usu',
  templateUrl: 'cajasUsuario.html',
  standalone: true,
  imports: [SharedModule, PickListModule, DragDropModule, OrderListModule],
})
export class CajasUsuarioComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  lcajerosorg: any[];

  lcajerosdisp: any[];

  draggedCajero: any;

  // tslint:disable-next-line:max-line-length
  public imgdata = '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';

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajAgenciaCaja', 'ASIGANCIONCAJEROS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.editable = false;
    this.ins = false;
  }

  crearNuevo() {
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    const cajeros = this.lcajerosorg.filter(val => val.cu === this.registro.cusuario);
    if (cajeros.length === 1) {
      this.lcajerosdisp.push(cajeros[0]);
    }
    this.registro.cusuario = null;
    this.registro.mdatos = {};
    this.actualizar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccaja', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubqueryPorSentencia('select (select p.nombre from TperPersonaDetalle p where p.pk.ccompania=u.pk.ccompania and p.pk.cpersona=u.cpersona) from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuario', 'np');
    consulta.addSubqueryPorSentencia('select (select (select a.archivo from TgenArchivoDetalle a where a.pk = p.carchivofoto) from TperPersonaDetalle p where p.pk.ccompania=u.pk.ccompania and p.pk.cpersona=u.cpersona) from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuario', 'foto');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltrosigual.pk_csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.mfiltrosigual.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
  }

  consultarCajeros() {
    this.lcajerosorg = [];
    this.lcajerosdisp = [];

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'ASOCIACION_CAJEROS';

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }

          this.lcajerosorg = resp.lcajeros;
          this.lcajerosdisp = resp.lcajeros;

          for (const i in this.lcajerosdisp) {
            if (this.lcajerosdisp.hasOwnProperty(i)) {
              const item = this.lcajerosdisp[i];
              // Foto defecto
              if (this.estaVacio(item.foto)) {
                item.foto = this.imgdata;
              }

            }
          }
          for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
              const item = this.lregistros[i];
              // Filtra existentes
              this.lcajerosdisp = this.lcajerosdisp.filter((val) => val.cu !== item.cusuario);
            }
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {
      for (const i in this.lregistros) {
        if (this.lregistros.hasOwnProperty(i)) {
          const item = this.lregistros[i];
          if (!this.estaVacio(item.cusuario) && this.estaVacio(item.mdatos.foto)) {
            item.mdatos.foto = this.imgdata;
          }
        }
      }
      if (resp[this.alias].length > 0) {
        this.consultarCajeros();
      } else {
        this.mostrarMensajeWarn('CAJAS NO DEFINIDAS');
      }
    }
  }

  grabar(): void {
    this.lmantenimiento = [];
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
    }
  }

  dragStart(event, car: any) {
    this.draggedCajero = car;
  }

  dropCajero(event, reg) {
    if (this.draggedCajero) {
      if (!this.estaVacio(reg.cusuario)) {
        this.mostrarMensajeWarn('CAJA YA OCUPADA');
        return;
      }
      if (!reg.activo) {
        this.mostrarMensajeWarn('CAJA INACTIVA');
        return;
      }
      this.selectRegistro(reg);
      this.registro.cusuario = this.draggedCajero.cu;
      this.registro.mdatos = Object.assign(this.registro.mdatos, this.draggedCajero);

      this.actualizar();

      this.lcajerosdisp = this.lcajerosdisp.filter((val, i) => val.cu !== this.draggedCajero.cu);
      this.draggedCajero = null;
    }
  }

  dragEnd(event) {
    this.draggedCajero = null;
  }
}
