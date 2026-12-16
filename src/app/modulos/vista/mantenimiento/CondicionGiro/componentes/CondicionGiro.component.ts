import { AfterViewInit, Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FirmantesComponent } from '../../firmantes/componentes/_firmantes.component';



@Component({
  selector: 'app-condiciongiro',
  templateUrl: 'CondicionGiro.html',
  standalone: true,
  imports: [SharedModule]
})
export class CondicionGiroComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  firmantes: FirmantesComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltipocondiciongiro: SelectItem[] = [{ label: '...', value: null }];
  mostrarGrabar = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisCondicionesGiro', 'CONDICIONGIRO', true, false);
    this.componentehijo = this;
    this.lregistros = []
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mfiltros.ffin = this.fechaactual;
    this.formeditable = true;
  }
  ngAfterViewInit() {
    this.formeditable = true;
    this.verificaValidacionForm = true;
  }

  public crearDtoConsulta(): Consulta {

    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TvisTipoInstruccionGiro', 'nombre', 'nninstrucciongiro', 'i.pk = t.ctipoinstruccion ');

    this.addConsulta(consulta);
    return consulta;
  }

  crearNuevo() {
    super.crearNuevo();
    ///todos los datos del registro
  }

  actualizar() {
    this.registro.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.registro.factualizacion = this.appService.dtoServicios.mradicacion.fcontable;
    super.actualizar();
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  consultarCatalogos() {

  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO DE CONDICION GIRO');
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {

      if (!this.estaVacio(resp.CONDICIONGIRO)) {
        this.registro = resp.CONDICIONGIRO[0];
      }

    }
  }
  // Inicia MANTENIMIENTO *********************
  public grabar(): void {


  }

  public crearDtoMantenimiento() {

  }

  public postCommit(resp: any) {

  }


  actualizarTipoRelacionFirma(ctipoinstruccion: any) {
    this.firmantes.actualizarCampoRelacion(ctipoinstruccion);
  }

}
