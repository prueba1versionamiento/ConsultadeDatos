import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SelectItem } from 'primeng/api';
import { NgxSpinnerService } from "ngx-spinner";
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { NgForm } from '@angular/forms';
import { ConsultaOperacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/componentes/consultaOperacion.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'app-gestion-cobranza-respagencia',
  templateUrl: './reportecobranzarespagencia.html',
  standalone: true,
  imports: [
    SharedModule,
    JasperModule,
    DocsTransaccionModule,
    LovUsuariosComponent,
    ChipModule
  ]
})
export class ReporteGestionCobranzaRespAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {
  msgserror: Message[];
  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  public ltipos: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public minDate: Date | undefined;
  public maxDate: Date | undefined;
  mostrarDialogoReporte: boolean = false;

  @ViewChild(ConsultaOperacionComponent, { static: true })
  opeCar: ConsultaOperacionComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  @ViewChild(DocsTransaccionComponent, { static: true })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovusuarios: LovUsuariosComponent;

  constructor(router: Router, appService: AppService, private spinner: NgxSpinnerService) {
    super(router, appService, 'ABSTRACT', 'REPORTE_LLAMADAS', false);
  }

  ngOnInit(): void {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.consultarCatalogos();
    this.minDate = new Date();
    this.maxDate = new Date();
  }

  ngAfterViewInit() {
  }

  public postQuery(resp: any) {
    this.lregistros = resp.registro;
  }


  consultarCatalogos(): void {
    const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos(
      "SUCURSAL",
      consultaSucursal,
      this.lsucursales,
      super.llenaListaCatalogo,
      "pk.csucursal"
    );
    const mfiltrosMetodo: any = { pk_ccatalogo: 230 };
    const mfiltrosEsp: any = { pk_cdetalle: 'IN (1,14,17,18,19)' };
    const consultaTipo = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.pk.cdetalle", {}, mfiltrosEsp, mfiltrosMetodo);
    this.addConsultaCatalogos(
      "TIPO",
      consultaTipo,
      this.ltipos,
      super.llenaListaCatalogo,
      "pk.cdetalle"
    );
    this.ejecutarConsultaCatalogos();
  }

  grabar(): void {
  }

  consultar() {
    this.fijarFiltrosConsulta()
    this.rqConsulta.CODIGOCONSULTA = 'DATOS_LLAMADAS_NOTIFICACION';
    this.rqConsulta.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.rqConsulta.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    this.rqConsulta.tipoGestion = parseInt(this.registro.ctipo)
    this.rqConsulta.agencia = this.appService.dtoServicios.mradicacion['cs'];
    this.rqConsulta.cUsuarioConsulta = !this.estaVacio(this.mfiltros.cusuario) ? this.mfiltros.cusuario : '0';
    this.rqConsulta.tipoReporte = 0; // enviamos cero para armar script
    super.consultar();
  }

  private fijarFiltrosConsulta() {
    if (this.mcampos.fdesde && this.mcampos.fhasta && this.registro.ctipo) {
      this.mostrarDialogoReporte = true;
    }
  }

  descargarReporte() {
    let nombre_reporte = this.ltipos.filter(t => t.value == this.registro.ctipo)[0].label
    this.jasper.encerar();
    this.jasper.nombreReporteJasper = '12/reporte_gestioncobranza_resp_agencia.jasper';
    this.jasper.nombreArchivo = nombre_reporte + "-" + this.appService.dtoServicios.mradicacion['ns'];
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);;
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
    this.jasper.parametros.tipogestion = this.registro.ctipo;
    this.jasper.parametros.sucursal = this.appService.dtoServicios.mradicacion['cs'];
    this.jasper.parametros.usuario = !this.estaVacio(this.mfiltros.cusuario) ? this.mfiltros.cusuario : '0';
    this.jasper.agregarparametrosgenerales();
    this.jasper.agregarParametrosCore();
    this.spinner.show();
    this.jasper.generaReporteCore();
  }

  public postCommit(resp: any) {
  }

  mostrarLovUsuarios(): void {
    this.lovusuarios.mostrarSucursal = false;
    this.lovusuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion['cs'];
    this.lovusuarios.consultar();
    this.lovusuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }
}
