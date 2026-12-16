import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { SolicitudComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/submodulos/datosgenerales/componentes/_solicitud.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-personas-rel',
  templateUrl: '_personasRelacionadas.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class PersonasRelacionadasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @Input()
  operacion: SolicitudComponent;

  public lcausaeliminacion: SelectItem[] = [{ label: '...', value: null }];

  public lcausaeliminacionelegir: SelectItem[] = [{ label: '...', value: null }];

  public lrelacion: SelectItem[] = [{ label: '...', value: null }];

  public lestadoregistro: any = [{ label: '...', value: null }];

  public registroSustitucion: any = { pk: {}, mdatos: {} };

  public mostrarDialogoEliminar = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacionPersona', 'TCAROPERACIONPERSONA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.llamarnuevo = false;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    this.registro.mdatos.actualizada = true;
    super.actualizar();

    this.crearnuevoRegistro();
    this.registro = Object.assign(this.registro, this.registroSustitucion);
    super.actualizar();
    this.registroSustitucion = { pk: {}, mdatos: {} };
  }

  eliminar() {
  }

  mostrarEliminar(registro: any) {
    this.selectRegistro(registro);
    this.mostrarDialogoGenerico = false;
    this.mostrarDialogoEliminar = true;
  }

  eliminarGaranteCodeudor() {
    if (this.operacion.registro.cclasegarantia == 'GT') {
      this.mostrarMensajeError('TIPO DE GARANTIA (GT) NO PERMITE ELIMINACIÓN');
      return;
    }

    super.actualizar();
    this.mostrarDialogoEliminar = false;
  }

  cancelar() {
    super.cancelar();
    this.registroSustitucion = { pk: {}, mdatos: {} };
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden, t.pk.cpersona', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TcarRelacionPersona', 'nombre', 'nrelacion', 'i.pk=t.crelacion');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.remueveCausaEliminacion();
  }

  grabar(): void {
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonaSelec(reg: any): void {
    if (this.existePersonaIngresada(reg.registro.cpersona)) {
      return;
    };

    this.registroSustitucion = { pk: {}, mdatos: {} };

    if (this.operacion.registro.cclasegarantia == 'GT') {
      this.registro.cestadoregistrocdetalle = 'T';
      this.registro.ccausaeliminacdetalle = 'S';
      this.registroSustitucion.cestadoregistrocdetalle = 'N';
    } else {
      this.registro.ccausaeliminacdetalle = 'S';
    }

    this.registroSustitucion.mdatos.actualizada = true;
    this.registroSustitucion.cestadoregistroccatalogo = 9385;
    this.registroSustitucion.ccausaeliminaccatalogo = 9386;
    this.registroSustitucion.pk.ccompania = this.registro.pk.ccompania;
    this.registroSustitucion.pk.coperacion = this.operacion.registro.pk;
    this.registroSustitucion.pk.cpersona = reg.registro.cpersona;
    this.registroSustitucion.mdatos.npersona = reg.registro.nombre;
    this.registroSustitucion.crelacion = this.registro.crelacion;
    this.registroSustitucion.mdatos.nrelacion = this.registro.mdatos.nrelacion;
    this.registroSustitucion.cpersonasustituida = this.registro.pk.cpersona;
    this.registroSustitucion.orden = this.lregistros.length + 1;
  }

  existePersonaIngresada(cpersona) {
    for (const item of this.lregistros) {
      if (item.pk.cpersona === cpersona) {
        this.mostrarMensajeError('PERSONA YA SELECCIONADA');
        return true;
      }
    }
    return false;
  }

  remueveCausaEliminacion() {
    while (this.lcausaeliminacionelegir.length > 0) {
      this.lcausaeliminacionelegir.pop();
    }

    for (const i in this.lcausaeliminacion) {
      if (this.lcausaeliminacion.hasOwnProperty(i)) {
        const item = this.lcausaeliminacion[i];
        if (item.value != 'S') {
          this.lcausaeliminacionelegir.push(item);
        }
      }
    }
  }
}
