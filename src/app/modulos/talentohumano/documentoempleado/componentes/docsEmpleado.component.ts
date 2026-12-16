import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { CamaraModule } from '../../../../util/componentes/camara/camara.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
@Component({
  selector: 'app-docs-empleado',
  templateUrl: 'docsEmpleado.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, FileUploadModule, CamaraModule, DocsTransaccionModule],
})
export class DocsEmpleadoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  public idrelacionadodoccontratosth: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDetalle', 'PERSONADETALLE', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.componentedocs = this.docsportransaccion;
    this.componentedocs.cmodulodocs = 14;
    this.componentedocs.ctransacciondocs = 65;
    this.componenteprincipal = this.componentehijo
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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

  consultar() {
    this.crearDtoConsulta();
    this.consultarIdRelacionado();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.componentedocs.consultarDocumentos();
  }

  grabar(): void {
    if (this.grabo) {
      this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
      return;
    }
    this.componentedocs.valoridrelacionado = this.idrelacionadodoccontratosth;
    //Madamos la ruta para los documentos
    this.rqMantenimiento.mdatos.rutas = this.inicializarRutas();
    super.grabar();
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK') {
      super.mostrarMensajeSuccess('TRANSACCION FINALIZADA CORRECTAMENTE');
      this.consultar();
    }
  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.registro.pk.cpersona = reg.registro.cpersona;
      this.registro.nombre = reg.registro.nombre;
      this.rqMantenimiento.registro;
      this.rqMantenimiento.cpersona = reg.registro.cpersona;
      this.consultar();
    }
  }

  public consultarIdRelacionado() {
    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.cmodulo = '14';
    rqConsulta.ctransaccion = '65';
    rqConsulta.cpersona = this.mfiltros.pk_cpersona;
    rqConsulta.CODIGOCONSULTA = 'IDRELACIONADOCONTRATOSTH';

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.idrelacionadodoccontratosth = resp.IDRELACIONADOCONTRATOSTH === undefined ? this.mostrarMensajeError("IDRELACIONADO NULO") : resp.IDRELACIONADOCONTRATOSTH;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  //Agregamos las rutas para los documentos
  inicializarRutas() {
    return {
      anio: String(this.anioactual),
      mes: String(this.mesactual),
      dia: String(this.diaactual),
      sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
      identificacion: String(this.registro.identificacion),
      cpersona: String(this.registro.pk.cpersona),
    };
  }
}
