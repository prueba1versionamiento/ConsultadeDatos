import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovActivosComponent } from '@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component';
import { SelectItem } from 'primeng/api';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-ope-asignacion-det',
  templateUrl: '_opeAsignacionDet.html',
  standalone: true,
  imports: [SharedModule, LovActivosComponent]
})
export class OpeAsignacionDetComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formAsignacionDet', { static: true })
  formAsignacionDet: NgForm;

  @ViewChild(LovActivosComponent, { static: false })
  private lovActivos: LovActivosComponent;

  public lestadosConservacion: SelectItem[] = [{ label: '...', value: null }];
  public lestadosDisponibilidad: SelectItem[] = [{ label: '...', value: null }];
  public lrechazos: any[] = [];
  public mostrarDialogoRechazos = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TacfOperacionAsignacionDet', 'ASIGNACIONDET', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.estconserventregaccatalogo = 9375;
    this.registro.disposicionccatalogo = 9485;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.cantidad = 10000;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltrosigual.pk_coperacion)) {
      this.mostrarMensajeError('CÓDIGO DE ACTIVO REQUERIDO');
      return false;
    }
    return true;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    this.actualizarOrden();
    super.grabar();
  }

  validaGrabar() {
    if (!this.formAsignacionDet.valid) {
      this.mostrarMensajeError('COMPLETAR LA INFORMACIÓN REQUERIDA');
      return;
    }
    return super.validaGrabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  mostrarLovActivos(): void {
    this.lovActivos.mfiltrosigual.cestatus = 'VIG';
    this.lovActivos.mfiltrosesp.casignacion = 'is null';
    if (!this.lovActivos.consulto) {
      this.lovActivos.consultar();
    }
    this.lovActivos.showDialog();
  }

  fijarLovActivoSelec(reg: any): void {
    if (!this.estaVacio(reg.registro)) {
      if (this.existeActivo(reg.registro)) {
        this.mostrarMensajeError('ACTIVO YA AGREGADO');
        return;
      }
      this.crearNuevo();
      this.registro.pk.coperacion = reg.registro.cope;
      this.registro.mdatos.nactivo = reg.registro.nombre;
      this.registro.mdatos.ntipo = reg.registro.ntipo;
      this.registro.mdatos.valor = reg.registro.valcompra;
      this.registro.orden = this.actualizarOrden() + 1;
      this.actualizar();
    }
  }

  eliminarRegistro(index) {
    let activos = [];
    let j = 1;
    for (let i = 0; i < this.lregistros.length; i++) {
      if (index != i) {
        this.lregistros[i].orden = j;
        activos.push(this.lregistros[i]);
        j++;
      }
    }
    this.lregistros = activos;
  }

  existeActivo(reg) {
    let existe = false;
    for (const item of this.lregistros) {
      if (item.pk.coperacion === reg.cope) {
        existe = true;
        break;
      }
    }
    return existe;
  }


  actualizarOrden() {
    return this.lregistros.length;

  }

  consultarRechazos(reg: any) {
    const rqConsulta: any = new Object();
    const consulta = super.crearConsulta(
      'TacfOperacionAsignacionDet',
      'Y',
      't.pk.casignacion desc',
      null,
      null,
      { pk_coperacion: reg.pk.coperacion, esrechazado: 1 }
    );
    consulta.addSubquery('TacfOperacionAsignacion', 'fentrega', 'fentrega', 'i.pk=t.pk.casignacion');
    consulta.addSubquery('TacfOperacionRecepcion', 'frecibe', 'frecibe', 'i.pk=t.crecepcion');
    consulta.addSubqueryPorSentencia(
      'select p.nombre from TperPersonaDetalle p where (p.pk.ccompania, p.pk.cpersona) = (select a.ccompania, a.cpersonaasignada from TacfOperacionAsignacion a where a.pk = t.pk.casignacion)',
      'nombrefuncionario'
    );
    consulta.addSubqueryPorSentencia(
      'select d.nombre from TgenCargo d where (d.pk.carea, d.pk.ccargo) = (select a.carea, a.ccargo from TacfOperacionAsignacion a where a.pk = t.pk.casignacion)',
      'cargo'
    );

    rqConsulta['RECHAZOS'] = consulta;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe({
        next: resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
          if (resp.cod === 'OK') {
            this.lrechazos = resp.RECHAZOS || [];
            this.mostrarDialogoRechazos = true;
          }
        },
        error: error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      });
  }

  cerrarDialogoRechazos() {
    this.mostrarDialogoRechazos = false;
  }
}
